"use client";

import { startTransition, useActionState } from "react";

import { STALE_SIGN_IN_PAGE, unlessStale } from "@/components/admin/stale-page";
import { useHydrated } from "@/components/admin/useHydrated";

import { resetPasswordAction } from "../actions";

/* A page opened before the portal was updated cannot run the action: say so instead of failing. */
const setPassword = (previous: string | null, form: FormData) =>
  unlessStale(() => resetPasswordAction(previous, form), () => STALE_SIGN_IN_PAGE);

export default function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const [error, action, pending] = useActionState(setPassword, null);
  const hydrated = useHydrated();
  return (
    /* onSubmit rather than `action`, so a rejected attempt keeps what was typed.
       See LoginForm for method="post" and the button waiting for hydration —
       here it also keeps the link's token out of the address bar. */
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
      <input type="hidden" name="token" value={token} />
      {/* Tells a password manager which account the new password belongs to. */}
      <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
      <label className="adm-field">
        <span>New password</span>
        <input type="password" name="password" autoComplete="new-password" minLength={10} required autoFocus />
        <small>At least 10 characters.</small>
      </label>
      <label className="adm-field">
        <span>New password again</span>
        <input type="password" name="confirm" autoComplete="new-password" minLength={10} required />
      </label>
      <button type="submit" className="adm-btn" disabled={pending || !hydrated}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
