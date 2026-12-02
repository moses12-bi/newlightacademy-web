import Link from "next/link";
import { notFound } from "next/navigation";

import ActionForm from "@/components/admin/ActionForm";
import RoleFields from "@/components/admin/RoleFields";
import { formatDate, formatDateTime } from "@/lib/admin/format";
import { getUser, requireAdmin } from "@/lib/server/auth";

import { saveUserAction } from "../../../actions";

export const metadata = { title: "Edit user" };

export default async function EditUserPage({ params }: PageProps<"/admin/users/[id]">) {
  const me = await requireAdmin("Only administrators can open Users.");
  const { id } = await params;
  const account = getUser(Number(id));
  if (!account) notFound();

  return (
    <>
      <div className="adm-head">
        <div>
          <Link href="/admin/users" className="adm-small">
            ← Users
          </Link>
          <h1>{account.name}</h1>
          <p>
            {account.invited
              ? "Invited — not signed in yet"
              : account.last_login_at
                ? `Last sign-in ${formatDateTime(account.last_login_at)}`
                : "Not signed in yet"}{" "}
            · Added {formatDate(account.created_at)}
          </p>
        </div>
      </div>

      <section className="adm-card" style={{ maxWidth: 640 }}>
        <ActionForm action={saveUserAction} submitLabel="Save" pendingLabel="Saving…">
          <input type="hidden" name="id" value={account.id} />
          {/* Ids are used again after a removal: saving checks this is still the account shown. */}
          <input type="hidden" name="expect" value={account.email} />
          <label className="adm-field">
            <span>Name</span>
            <input type="text" name="name" defaultValue={account.name} required autoComplete="off" />
          </label>
          <label className="adm-field">
            <span>Email</span>
            <input type="email" name="email" defaultValue={account.email} required autoComplete="off" />
            <small>
              {account.id === me.id
                ? "You sign in with this address. Check it before saving."
                : "They sign in with this address."}
              {account.invited ? " Changing it cancels the invitation already sent." : null}
            </small>
          </label>
          <RoleFields value={account.role} locked={account.id === me.id} />
        </ActionForm>
      </section>
    </>
  );
}
