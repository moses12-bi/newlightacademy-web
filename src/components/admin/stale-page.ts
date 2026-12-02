import { unstable_isUnrecognizedActionError } from "next/navigation";

/**
 * After the portal is updated (each push to main deploys it), a page that was
 * already open still carries the old version's Server Actions, which the server
 * no longer knows: Next.js then throws instead of saving. Forms catch that and
 * say so, keeping what was typed on screen so it can be copied.
 */
export const STALE_PAGE =
  "The portal was updated after you opened this page, so it cannot save from it. Copy anything you typed, reload the page, and save again.";

/** The same, on the sign-in pages, where nothing typed needs keeping. */
export const STALE_SIGN_IN_PAGE = "The portal was updated after you opened this page. Reload the page and try again.";

/** True for the error a Server Action call throws when it comes from a page opened before an update. */
export function isStalePage(error: unknown): boolean {
  return unstable_isUnrecognizedActionError(error);
}

/**
 * Runs a form's Server Action; if the page is out of date, answers with
 * `stale()` instead of throwing. Everything else (a redirect, a real failure)
 * goes on as before.
 */
export async function unlessStale<T>(run: () => Promise<T>, stale: () => T): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (isStalePage(error)) return stale();
    throw error;
  }
}
