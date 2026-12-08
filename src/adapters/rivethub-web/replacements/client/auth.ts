import { ReauthRequiredError } from "@rivethub/client";
import { desktopBridge } from "../lib/desktop";

/** T3's server holds the node session. This page never sees a login code, cookie or CSRF token. */
export async function signInWithCode(_code: string): Promise<void> {}

const REFRESH_FAILED = "Couldn't refresh the sign-in. Check that rh is running.";

/** Runs again once, after the T3 server has signed in to the node again. */
export async function withFreshLogin<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (!(error instanceof ReauthRequiredError)) throw error;
  }
  const renewed = await Promise.resolve(desktopBridge()?.relogin()).catch(() => null);
  if (renewed == null) throw new Error(REFRESH_FAILED);
  try {
    return await run();
  } catch (error) {
    throw error instanceof ReauthRequiredError ? new Error(REFRESH_FAILED) : error;
  }
}
