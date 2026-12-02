import { ROLE_HINTS, ROLE_LABELS, ROLES, type Role } from "@/lib/server/auth";

/**
 * Users: Administrator or Editor, each with a line on what it can do. For
 * server-rendered pages only, as it reads the roles from the auth module. On
 * your own account the choice is shown locked: nobody can change their own role.
 */
export default function RoleFields({ value = "editor", locked = false }: { value?: Role; locked?: boolean }) {
  return (
    <fieldset className="adm-field" style={{ border: 0, padding: 0, margin: 0 }}>
      <legend className="adm-label" style={{ marginBottom: 6 }}>
        Role
      </legend>
      {ROLES.map((role) => (
        <label key={role} className="adm-check" style={{ alignItems: "flex-start" }}>
          <input
            type="radio"
            name="role"
            value={role}
            defaultChecked={role === value}
            disabled={locked}
            style={{ marginTop: 3 }}
          />
          <span>
            {ROLE_LABELS[role]}
            <small style={{ display: "block", fontWeight: 400 }}>{ROLE_HINTS[role]}</small>
          </span>
        </label>
      ))}
      {locked ? <small>You cannot change your own role. Another Administrator can.</small> : null}
    </fieldset>
  );
}
