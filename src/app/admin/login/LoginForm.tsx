"use client";

import { startTransition, useActionState } from "react";

import { STALE_SIGN_IN_PAGE, unlessStale } from "@/components/admin/stale-page";
import { useHydrated } from "@/components/admin/useHydrated";

import { loginAction } from "../actions";

/* A page opened before the portal was updated cannot run the action: say so instead of failing. */
const signIn = (previous: string | null, form: FormData) => unlessStale(() => loginAction(previous, form), () => STALE_SIGN_IN_PAGE);

export default function LoginForm({ next }: { next: string }) {
  const [error, action, pending] = useActionState(signIn, null);
  const hydrated = useHydrated();
  return (
    /* onSubmit rather than `action`, so a failed attempt does not clear the email.
       method="post" and the button waiting for hydration keep a submit before the
       script has loaded from sending the password in the address bar. */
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
      <input type="hidden" name="next" value={next} />
      <label className="adm-field">
        <span>Email</span>
        <input type="email" name="email" autoComplete="username" required autoFocus />
      </label>
      <label className="adm-field">
        <span>Password</span>
        <input type="password" name="password" autoComplete="current-password" required />
      </label>
      <button type="submit" className="adm-btn" disabled={pending || !hydrated}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
