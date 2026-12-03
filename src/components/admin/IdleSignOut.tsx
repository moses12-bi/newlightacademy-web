"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Mirrors IDLE_MINUTES in src/lib/server/auth.ts, which enforces it on the server. */
const IDLE_MS = 30 * 60 * 1000;
const WARN_MS = 2 * 60 * 1000;
/* While someone is working, the server hears about it at most once a minute. */
const CHECK_IN_MS = 60 * 1000;
/* Shared by every portal tab of this browser: working in one keeps them all open. */
const KEY = "nla-portal-last-activity";
const ACTIVITY = ["pointerdown", "keydown", "input", "scroll", "wheel", "touchstart", "pointermove"] as const;

const lastActivity = (fallback: number) => Number(window.localStorage.getItem(KEY)) || fallback;

/**
 * Signs the portal out after 30 minutes without activity, with a warning two
 * minutes before. The server ends an unused session by itself (auth.ts); this
 * makes the open page follow, so a portal left open on a shared computer does
 * not stay readable, and it tells the server about work that sends it nothing
 * (typing a long post), so that does not count as inactivity.
 */
export default function IdleSignOut() {
  const [left, setLeft] = useState<number | null>(null);
  /* Set when the page starts watching (the server has just seen a request then). */
  const lastCheckIn = useRef(0);
  const lastMark = useRef(0);

  const checkIn = useCallback(() => {
    lastCheckIn.current = Date.now();
    fetch("/api/admin/session", { method: "POST" })
      .then((response) => {
        if (response.status === 401) window.location.replace("/admin/login?idle=1");
      })
      .catch(() => {});
  }, []);

  const mark = useCallback(() => {
    const time = Date.now();
    /* pointermove fires constantly: note activity at most every few seconds. */
    if (time - lastMark.current < 5000) return;
    lastMark.current = time;
    window.localStorage.setItem(KEY, String(time));
    setLeft(null);
    if (time - lastCheckIn.current >= CHECK_IN_MS) checkIn();
  }, [checkIn]);

  useEffect(() => {
    const start = Date.now();
    lastCheckIn.current = start;
    window.localStorage.setItem(KEY, String(Math.max(start, lastActivity(0))));
    for (const name of ACTIVITY) window.addEventListener(name, mark, { passive: true, capture: true });
    const tick = window.setInterval(() => {
      const idle = Date.now() - lastActivity(start);
      if (idle >= IDLE_MS) {
        window.clearInterval(tick);
        fetch("/api/admin/session", { method: "DELETE" })
          .catch(() => {})
          .finally(() => window.location.replace("/admin/login?idle=1"));
      } else if (idle >= IDLE_MS - WARN_MS) setLeft(IDLE_MS - idle);
      else setLeft(null);
    }, 5000);
    return () => {
      window.clearInterval(tick);
      for (const name of ACTIVITY) window.removeEventListener(name, mark, { capture: true });
    };
  }, [mark]);

  if (left === null) return null;
  const seconds = Math.max(0, Math.ceil(left / 1000));
  return (
    <div role="alertdialog" aria-labelledby="idle-title" aria-describedby="idle-text" className="adm-idle">
      <div className="adm-card adm-stack">
        <h2 id="idle-title">Still there?</h2>
        <p id="idle-text">
          Nothing has happened in the portal for a while, so you will be signed out in{" "}
          <b>
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </b>
          . Anything not saved will be lost.
        </p>
        <div className="adm-actions">
          <button
            type="button"
            className="adm-btn"
            autoFocus
            onClick={() => {
              lastMark.current = 0;
              mark();
              checkIn();
            }}
          >
            Stay signed in
          </button>
        </div>
      </div>
    </div>
  );
}
