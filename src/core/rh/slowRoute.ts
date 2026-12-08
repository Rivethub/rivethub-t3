import { RhHttpError, RhTimeoutError } from "./bridge";

/**
 * Reads a route that can hang. A node whose database is struggling takes 30 seconds to fail `/api/today`,
 * so callers wait `patienceMs` at most and the answer may arrive for the next caller. After a timeout or a 5xx the
 * route rests for `restMs`, which also keeps the expensive query off the struggling database. Other
 * failures, such as an offline node, are not remembered.
 */
export class SlowRoute<T> {
  #pending?: Promise<T>;
  #late?: { readonly value: T; readonly until: number };
  #failed?: { readonly error: unknown; readonly until: number };

  constructor(
    private readonly patienceMs = 2_500,
    private readonly restMs = 60_000,
  ) {}

  async read(load: () => Promise<T>): Promise<T> {
    const now = Date.now();
    if (this.#late && this.#late.until > now) return this.#late.value;
    if (this.#failed && this.#failed.until > now) throw this.#failed.error;
    let waiting = true;
    const pending = (this.#pending ??= load()
      .then(
        (value) => {
          if (!waiting) this.#late = { value, until: Date.now() + this.restMs };
          return value;
        },
        (error: unknown) => {
          if (error instanceof RhTimeoutError || (error instanceof RhHttpError && error.status >= 500)) {
            this.#failed = { error, until: Date.now() + this.restMs };
          }
          throw error;
        },
      )
      .finally(() => { this.#pending = undefined; }));
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        pending,
        new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new RhTimeoutError()), this.patienceMs); }),
      ]);
    } catch (error) {
      waiting = false;
      pending.catch(() => {});
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
}
