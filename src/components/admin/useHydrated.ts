"use client";

import { useSyncExternalStore } from "react";

const subscribeNothing = () => () => {};

/**
 * False in the server's HTML and until React has taken over the page, true
 * after. The portal's forms submit through JavaScript; their submit buttons
 * wait for this, because a form sent by the browser before then would go as
 * a plain request with whatever was typed — a password included.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(subscribeNothing, () => true, () => false);
}
