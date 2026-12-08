/** Hands a share code to the Receive page once. The code holds a decryption key, so it never enters a URL or storage. */
let pending: string | null = null;
let receiver: ((code: string) => void) | null = null;

export function setPendingReceiveCode(code: string | null): void {
  pending = code;
  deliver();
}

export function onPendingReceiveCode(next: (code: string) => void): () => void {
  receiver = next;
  deliver();
  return () => {
    if (receiver === next) receiver = null;
  };
}

function deliver(): void {
  if (pending === null || !receiver) return;
  const code = pending;
  pending = null;
  receiver(code);
}
