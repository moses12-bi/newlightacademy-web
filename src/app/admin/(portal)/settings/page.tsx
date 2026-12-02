import Flash from "@/components/admin/Flash";
import { SETTING_GROUPS, SETTINGS, getSetting, settingSource } from "@/lib/server/settings";

import { saveSettingsAction, testEmailAction } from "../../actions";
import { INVITE_LINK_DAYS, requireAdmin, RESET_LINK_MINUTES } from "@/lib/server/auth";

export const metadata = { title: "Settings" };

const SOURCE_TEXT = { portal: "set here", env: "from server environment", unset: "not set" } as const;

export default async function SettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  await requireAdmin("Only administrators can open Settings.");
  const params = await searchParams;

  return (
    <>
      <div className="adm-head">
        <div>
          <h1>Settings</h1>
          <p>Connections to email, media storage and the social networks. Secrets are stored encrypted.</p>
        </div>
      </div>
      <Flash ok={params.ok} error={params.error} />

      <div className="adm-stack">
        {SETTING_GROUPS.map((group) => (
          <section key={group.id} id={group.id} className="adm-card adm-stack" style={{ scrollMarginTop: 16 }}>
            <h2>{group.title}</h2>
            <p className="adm-small adm-muted">{group.intro}</p>
            {group.id === "email" ? (
              <p className="adm-flash adm-flash--warn">
                Password reset links (valid {RESET_LINK_MINUTES} minutes) and invitation links (valid {INVITE_LINK_DAYS}{" "}
                days) sign in to an account, Administrators&apos; included. If the mailbox the portal sends from keeps a
                copy of what it sends, anyone who can open that mailbox could use them. Gmail keeps every message in
                Sent; Hostinger usually keeps no copy of mail sent this way. Send a test email below, then look in that
                mailbox&apos;s Sent folder: if the test is there, send from a mailbox only Administrators can open. Keep
                “Deliver website enquiries to” on the office&apos;s address either way: enquiries go there, and so do
                replies to email sent from the Email and Inbox pages.
              </p>
            ) : null}
            <form action={saveSettingsAction} className="adm-form">
              <input type="hidden" name="group" value={group.id} />
              <div className="adm-row">
                {SETTINGS.filter((def) => def.group === group.id).map((def) => {
                  const source = settingSource(def.key);
                  const value = def.secret ? "" : getSetting(def.key);
                  return (
                    <div key={def.key} className="adm-field">
                      <label htmlFor={`s-${def.key}`} className="adm-label">
                        {def.label}
                      </label>
                      <input
                        id={`s-${def.key}`}
                        type={def.secret ? "password" : "text"}
                        name={def.key}
                        defaultValue={source === "portal" ? value : ""}
                        placeholder={
                          def.secret
                            ? source === "unset"
                              ? "not set"
                              : "•••••••• (leave blank to keep)"
                            : source === "env"
                              ? value
                              : def.placeholder
                        }
                        autoComplete="off"
                      />
                      <small>
                        <span className={`adm-pill ${source === "unset" ? "" : "adm-pill--ok"}`}>{SOURCE_TEXT[source]}</span>{" "}
                        <span className="adm-code">{def.key}</span>
                        {def.help ? <> — {def.help}</> : null}
                      </small>
                      {def.secret && source === "portal" ? (
                        <label className="adm-check adm-small">
                          <input type="checkbox" name={`clear_${def.key}`} /> Clear
                        </label>
                      ) : null}
                    </div>
                  );
                })}
              </div>
              <div className="adm-actions">
                <button type="submit" className="adm-btn">
                  Save {group.title.split(" ")[0].toLowerCase()} settings
                </button>
              </div>
            </form>
            {group.id === "email" ? (
              <form action={testEmailAction} className="adm-actions">
                <input type="email" name="to" placeholder="Send a test to… (defaults to you)" style={{ maxWidth: 320 }} />
                <button type="submit" className="adm-btn adm-btn--ghost">
                  Send test email
                </button>
              </form>
            ) : null}
          </section>
        ))}
      </div>
    </>
  );
}
