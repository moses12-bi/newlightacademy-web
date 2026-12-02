"use client";

import { useState } from "react";

import { useHydrated } from "@/components/admin/useHydrated";

/**
 * Users → Add a user: how the new account gets its first password. An emailed
 * invitation is the default; without outgoing email only a temporary password
 * is possible, so that is chosen instead.
 */
export default function SignInChoice({ canEmail, inviteDays }: { canEmail: boolean; inviteDays: number }) {
  const [how, setHow] = useState<"invite" | "password">(canEmail ? "invite" : "password");
  /* Before the page's script has loaded, a submit would go as a plain request
     with what was typed in the address bar: the password waits (useHydrated). */
  const hydrated = useHydrated();
  return (
    <fieldset className="adm-field" style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="adm-label" style={{ marginBottom: 6 }}>
        How they get in
      </legend>
      <label className="adm-check" style={{ alignItems: "flex-start" }}>
        <input
          type="radio"
          name="how"
          value="invite"
          checked={how === "invite"}
          onChange={() => setHow("invite")}
          disabled={!canEmail}
          style={{ marginTop: 3 }}
        />
        <span>
          Email an invitation
          <small style={{ display: "block", fontWeight: 400 }}>
            {canEmail
              ? `They get an email with a link to choose their own password. The link works for ${inviteDays} days.`
              : "Not possible yet: outgoing email is not set up (Settings → Email)."}
          </small>
        </span>
      </label>
      <label className="adm-check" style={{ alignItems: "flex-start" }}>
        <input
          type="radio"
          name="how"
          value="password"
          checked={how === "password"}
          onChange={() => setHow("password")}
          style={{ marginTop: 3 }}
        />
        <span>
          Set a temporary password
          <small style={{ display: "block", fontWeight: 400 }}>
            Give it to them privately. They can change it under My account.
          </small>
        </span>
      </label>
      {how === "password" ? (
        <label className="adm-field">
          <span>Temporary password</span>
          <input type="password" name="password" required minLength={10} autoComplete="new-password" disabled={!hydrated} />
          <small>At least 10 characters.</small>
        </label>
      ) : null}
    </fieldset>
  );
}
