"use client";

import { startTransition, useActionState } from "react";

import { STALE_SIGN_IN_PAGE, unlessStale } from "@/components/admin/stale-page";
import { useHydrated } from "@/components/admin/useHydrated";

import { requestPasswordResetAction } from "../actions";

/* A page opened before the portal was updated cannot run the action: say so instead of failing. */
const requestLink = (previous: string | null, form: FormData) =>
  unlessStale(() => requestPasswordResetAction(previous, form), () => STALE_SIGN_IN_PAGE);

export default function ForgotPasswordForm() {
  const [error, action, pending] = useActionState(requestLink, null);
  const hydrated = useHydrated();
  return (
    /* onSubmit rather than `action`, so a rejected request does not clear the email.
       See LoginForm for method="post" and the button waiting for hydration. */
    <form
      className="adm-form"
      method="post"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      {error ? (
        <p role="alert" className="adm-flash adm-flash--error">
          {error}
        </p>
      ) : null}
      <label className="adm-field">
        <span>Email</span>
        <input type="email" name="email" autoComplete="username" required autoFocus />
      </label>
      <button type="submit" className="adm-btn" disabled={pending || !hydrated}>
        {pending ? "Sending…" : "Email me a reset link"}
      </button>
    </form>
  );
}
