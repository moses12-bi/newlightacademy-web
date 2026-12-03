import Link from "next/link";

import ActionForm from "@/components/admin/ActionForm";
import Flash from "@/components/admin/Flash";
import { formatDateTime } from "@/lib/admin/format";
import { IDLE_MINUTES, requireUser, ROLE_HINTS, ROLE_LABELS, signedInBrowsers, twoStepSignIn } from "@/lib/server/auth";

import { changePasswordAction, signOutOtherBrowsersAction } from "../../actions";

export const metadata = { title: "My account" };

export default async function AccountPage({ searchParams }: PageProps<"/admin/account">) {
  const me = await requireUser();
  const params = await searchParams;
  const browsers = await signedInBrowsers(me.id);
  const others = browsers.filter((browser) => !browser.current).length;

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>My account</h1>
          <p>The account you are signed in with.</p>
        </div>
      </div>
      <Flash ok={params.ok} error={params.error} />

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

      <section className="adm-card adm-stack" style={{ marginTop: 16 }}>
        <h2>Signing in</h2>
        <p className="adm-small">
          {twoStepSignIn()
            ? "After your password, a 6-digit code is emailed to you, and you type it in to finish signing in."
            : "Two-step sign-in is off: it needs outgoing email, which an Administrator sets up under Settings → Email."}{" "}
          The portal signs you out after {IDLE_MINUTES} minutes without activity.
        </p>
        <p className="adm-small">
          You are signed in on {browsers.length === 1 ? "this browser only" : `${browsers.length} browsers, this one included`}
          {browsers.length ? ` (this one since ${formatDateTime(browsers.find((browser) => browser.current)?.signedIn ?? browsers[0].signedIn)})` : ""}.
        </p>
        {others ? (
          <form action={signOutOtherBrowsersAction}>
            <button type="submit" className="adm-btn adm-btn--ghost adm-btn--sm">
              Sign out of {others === 1 ? "the other browser" : `the ${others} other browsers`}
            </button>
          </form>
        ) : null}
      </section>
    </>
  );
}
