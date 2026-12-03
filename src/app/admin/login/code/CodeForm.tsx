"use client";

import { startTransition, useActionState } from "react";

import { STALE_SIGN_IN_PAGE, unlessStale } from "@/components/admin/stale-page";
import { useHydrated } from "@/components/admin/useHydrated";

import { resendSignInCodeAction, verifySignInCodeAction } from "../../actions";

/* A page opened before the portal was updated cannot run its actions: say so instead of failing. */
const verify = (previous: string | null, form: FormData) =>
  unlessStale(() => verifySignInCodeAction(previous, form), () => STALE_SIGN_IN_PAGE);
const resend = () => unlessStale(() => resendSignInCodeAction(), () => ({ ok: false, message: STALE_SIGN_IN_PAGE }));

/** The code box and "Send a new code". Both wait for the page's script, like the sign-in form. */
export default function CodeForm() {
  const [error, verifyAction, checking] = useActionState(verify, null);
  const [sent, resendAction, sending] = useActionState(resend, null);
  const hydrated = useHydrated();
  return (
    <>
      <form
        className="adm-form"
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startTransition(() => verifyAction(data));
        }}
      >
        {error ? (
          <p role="alert" className="adm-flash adm-flash--error">
            {error}
          </p>
        ) : null}
        <label className="adm-field">
          <span>Sign-in code</span>
          <input
            type="text"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={12}
            required
            autoFocus
            style={{ fontSize: 22, letterSpacing: "0.2em" }}
          />
        </label>
        <button type="submit" className="adm-btn" disabled={checking || !hydrated}>
          {checking ? "Checking…" : "Sign in"}
        </button>
      </form>
      <form
        method="post"
        onSubmit={(event) => {
          event.preventDefault();
          startTransition(() => resendAction());
        }}
      >
        {sent ? (
          <p role={sent.ok ? "status" : "alert"} className={`adm-flash adm-flash--${sent.ok ? "ok" : "error"}`}>
            {sent.message}
          </p>
        ) : null}
        <button type="submit" className="adm-btn adm-btn--ghost adm-btn--sm" disabled={sending || !hydrated}>
          {sending ? "Sending…" : "Send a new code"}
        </button>
      </form>
    </>
  );
}
