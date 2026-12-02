import Link from "next/link";

import ActionForm from "@/components/admin/ActionForm";
import ConfirmSubmit from "@/components/admin/ConfirmSubmit";
import Flash from "@/components/admin/Flash";
import PendingSubmit from "@/components/admin/PendingSubmit";
import RoleFields from "@/components/admin/RoleFields";
import SignInChoice from "@/components/admin/SignInChoice";
import { formatDateTime } from "@/lib/admin/format";
import { INVITE_LINK_DAYS, listUsers, requireAdmin, ROLE_LABELS } from "@/lib/server/auth";
import { mailConfigured } from "@/lib/server/mail";

import { addUserAction, removeUserAction, sendUserLinkAction } from "../../actions";

export const metadata = { title: "Users" };

export default async function UsersPage({ searchParams }: PageProps<"/admin/users">) {
  const me = await requireAdmin("Only administrators can open Users.");
  const params = await searchParams;
  const users = listUsers();
  const canEmail = mailConfigured();

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Users</h1>
          <p>
            Everyone who can sign in to the staff portal. Administrators can do everything; Editors can do everything
            except Users, Settings and connecting social media accounts.
          </p>
        </div>
      </div>
      <Flash ok={params.ok} error={params.error} />
      {!canEmail ? (
        <p className="adm-flash adm-flash--warn">
          Outgoing email is not set up (<Link href="/admin/settings#email">Settings → Email</Link>), so invitations and
          password reset links cannot be sent.
        </p>
      ) : null}

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Last sign-in</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>
                  <b>{user.name}</b> {user.id === me.id ? <span className="adm-pill">you</span> : null}
                </td>
                <td>{user.email}</td>
                <td>
                  <span className={`adm-pill ${user.role === "admin" ? "adm-pill--ok" : ""}`}>{ROLE_LABELS[user.role]}</span>
                </td>
                <td>
                  {user.invited ? <span className="adm-pill adm-pill--warn">Invited — not signed in yet</span> : "Active"}
                </td>
                <td>{formatDateTime(user.last_login_at)}</td>
                <td>
                  <div className="adm-actions">
                    <Link href={`/admin/users/${user.id}`} className="adm-btn adm-btn--ghost adm-btn--sm">
                      Edit
                    </Link>
                    {canEmail ? (
                      <form action={sendUserLinkAction}>
                        <input type="hidden" name="id" value={user.id} />
                        {/* Ids are used again after a removal: the action checks this is still the account shown. */}
                        <input type="hidden" name="expect" value={user.email} />
                        {/* Greyed out while the email goes: a second click would send a second link, and the first would stop working. */}
                        <PendingSubmit pendingLabel="Sending…" className="adm-btn adm-btn--ghost adm-btn--sm">
                          {user.invited ? "Resend invitation" : "Send password reset link"}
                        </PendingSubmit>
                      </form>
                    ) : null}
                    {user.id !== me.id ? (
                      <form action={removeUserAction}>
                        <input type="hidden" name="id" value={user.id} />
                        <input type="hidden" name="expect" value={user.email} />
                        <ConfirmSubmit
                          message={`Remove ${user.name} (${user.email})? They will no longer be able to sign in.`}
                          className="adm-btn adm-btn--danger adm-btn--sm"
                        >
                          Remove
                        </ConfirmSubmit>
                      </form>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="adm-card" style={{ marginTop: 16, maxWidth: 640 }}>
        <h2 style={{ marginBottom: 12 }}>Add a user</h2>
        <ActionForm action={addUserAction} submitLabel="Add user" pendingLabel="Adding…">
          <label className="adm-field">
            <span>Name</span>
            <input type="text" name="name" required autoComplete="off" />
          </label>
          <label className="adm-field">
            <span>Email</span>
            <input type="email" name="email" required autoComplete="off" />
            <small>They sign in with this address.</small>
          </label>
          <RoleFields />
          <SignInChoice canEmail={canEmail} inviteDays={INVITE_LINK_DAYS} />
        </ActionForm>
      </section>
    </>
  );
}
