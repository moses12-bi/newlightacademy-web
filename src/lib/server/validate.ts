/**
 * Checks on values that arrive from forms and links, shared by the portal's
 * Server Actions and the public form endpoints. They live here rather than in
 * src/app/admin/actions.ts because a "use server" file may only export Server
 * Actions.
 */

/**
 * A plausible email address. Capped at 254 characters (the longest an address
 * can be), and written so the pattern runs in linear time: the earlier
 * /^[^\s@]+@[^\s@]+\.[^\s@]+$/ backtracked quadratically, so one long run of
 * dots posted to a form could hold the server for hours.
 */
export function isEmailAddress(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(value);
}

const PORTAL_ORIGIN = "http://portal.local";

/**
 * Where to send someone after signing in (`next`) or after a form (`back`): a
 * page of the portal, or `fallback` for anything else. The value is resolved
 * the way a browser resolves it, so a prefix test cannot be fooled:
 * "/admin/..//evil.com" starts with "/admin" but opens //evil.com, another
 * site, and is refused here.
 */
export function safeNext(value: string, fallback = "/admin"): string {
  try {
    const url = new URL(value, PORTAL_ORIGIN);
    if (url.origin === PORTAL_ORIGIN && /^\/admin(\/|$)/.test(url.pathname)) {
      return `${url.pathname}${url.search}${url.hash}`;
    }
  } catch {
    /* Not a URL at all (e.g. "//[" ). */
  }
  return fallback;
}
