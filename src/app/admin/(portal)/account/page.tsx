import Link from "next/link";

import ActionForm from "@/components/admin/ActionForm";
import { requireUser, ROLE_HINTS, ROLE_LABELS } from "@/lib/server/auth";

import { changePasswordAction } from "../../actions";

export const metadata = { title: "My account" };

export default async function AccountPage() {
  const me = await requireUser();

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>My account</h1>
          <p>The account you are signed in with.</p>
        </div>
      </div>

      <div className="adm-grid-2">
        <section className="adm-card adm-stack">
          <h2>Your details</h2>
          <dl className="adm-kv">
            <dt>Name</dt>
            <dd>{me.name}</dd>
            <dt>Email</dt>
            <dd>{me.email}</dd>
            <dt>Role</dt>
            <dd>
              {ROLE_LABELS[me.role]}
              <div className="adm-small adm-muted">{ROLE_HINTS[me.role]}</div>
            </dd>
          </dl>
          <p className="adm-small adm-muted">
            {me.role === "admin" ? (
              <>
                To change your name or email, <Link href={`/admin/users/${me.id}`}>edit your account in Users</Link>.
              </>
            ) : (
              "To change your name, email or role, ask an Administrator."
            )}
          </p>
        </section>
        <section className="adm-card">
          <h2 style={{ marginBottom: 12 }}>Change your password</h2>
          <ActionForm action={changePasswordAction} submitLabel="Change password">
            <label className="adm-field">
              <span>Current password</span>
              <input type="password" name="current" required autoComplete="current-password" />
            </label>
            <label className="adm-field">
              <span>New password</span>
              <input type="password" name="password" required minLength={10} autoComplete="new-password" />
            </label>
            <label className="adm-field">
              <span>New password again</span>
              <input type="password" name="confirm" required minLength={10} autoComplete="new-password" />
            </label>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
