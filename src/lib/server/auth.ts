/**
 * Staff sign-in. Sessions are rows in the database keyed by a hashed random
 * token; the cookie holds only the token. Every portal page and every Server
 * Action calls `requireUser()` — the proxy's cookie check is only a fast
 * redirect, never the thing that grants access. What only Administrators may
 * use calls `requireAdmin()` instead.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { db, logActivity, now } from "./db";
import { fingerprint, hashPassword, hashToken, randomToken, verifyPassword } from "./crypto";

export const SESSION_COOKIE = "nla_session";
const SESSION_DAYS = 14;

/**
 * The two access levels. Administrators can do everything; Editors can do
 * everything except Users, Settings and connecting social media accounts.
 */
export type Role = "admin" | "editor";

export const ROLES: readonly Role[] = ["admin", "editor"];

export const ROLE_LABELS: Record<Role, string> = { admin: "Administrator", editor: "Editor" };

/** One line on what each role can do, wherever a role is chosen or shown. */
export const ROLE_HINTS: Record<Role, string> = {
  admin: "Everything, including Users, Settings and connecting social media accounts.",
  editor: "Everything except Users, Settings and connecting social media accounts.",
};

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export interface User {
  id: number;
  email: string;
  name: string;
  role: Role;
  created_at: string;
  last_login_at: string | null;
}

/** An account as the Users page shows it. */
export interface Account extends User {
  /** Added with an emailed invitation, and no password chosen yet. */
  invited: boolean;
}

/* Every query that builds a User selects these, from `users` aliased `u`. */
const USER_COLUMNS = "u.id, u.email, u.name, u.role, u.created_at, u.last_login_at";
/* An invited account has an empty password hash, which verifyPassword rejects. */
const ACCOUNT_COLUMNS = `${USER_COLUMNS}, u.password_hash = '' AS invited`;

function toAccount(row: Record<string, unknown> | undefined): Account | null {
  return row ? ({ ...row, invited: Boolean(row.invited) } as unknown as Account) : null;
}

/**
 * First run: with no staff accounts yet, `ADMIN_EMAIL` + `ADMIN_PASSWORD` from
 * the environment become the first account, an Administrator. After that the
 * variables are ignored, so changing them cannot be used to take over the portal.
 */
function ensureBootstrapUser(): void {
  const count = db().prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  if (count.n > 0) return;
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return;
  createUser(email, "Administrator", password, "admin");
}

export function hasAnyUser(): boolean {
  ensureBootstrapUser();
  const count = db().prepare("SELECT COUNT(*) AS n FROM users").get() as { n: number };
  return count.n > 0;
}

/**
 * Adds an account with the role chosen for it. With `password` null it has no
 * usable password (an empty hash, which `verifyPassword` rejects) until its
 * owner chooses one through an invitation link.
 */
export function createUser(email: string, name: string, password: string | null, role: Role): number {
  if (password !== null && password.length < 10) throw new Error("Passwords must be at least 10 characters.");
  const result = db()
    .prepare("INSERT INTO users (email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(email.trim().toLowerCase(), name.trim() || email, password === null ? "" : hashPassword(password), role, now());
  return Number(result.lastInsertRowid);
}

export function setPassword(userId: number, password: string): void {
  if (password.length < 10) throw new Error("Passwords must be at least 10 characters.");
  db().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(password), userId);
  /* Signing everyone else out is the point of changing a password — and any
     reset link still in someone's inbox stops working with it. */
  db().prepare("DELETE FROM sessions WHERE user_id = ?").run(userId);
  db().prepare("DELETE FROM password_resets WHERE user_id = ?").run(userId);
}

/* ------------------------------------------------------- password reset -- */

/** How long an emailed reset link works. */
export const RESET_LINK_MINUTES = 60;

/** How long an invitation to a new account works. */
export const INVITE_LINK_DAYS = 7;

/**
 * "Forgot your password?": a one-time link for the account with this email, or
 * null when there is no such account. The caller must answer the visitor the
 * same way either way, so the form cannot be used to find out who has an
 * account. Asking again replaces the earlier link. Administrators send the
 * same link from Users; `minutes` is longer only for an invitation.
 */
export function createPasswordReset(
  email: string,
  minutes = RESET_LINK_MINUTES,
): { token: string; user: Account } | null {
  const user = toAccount(
    db().prepare(`SELECT ${ACCOUNT_COLUMNS} FROM users u WHERE u.email = ?`).get(email.trim().toLowerCase()),
  );
  if (!user) return null;
  db().prepare("DELETE FROM password_resets WHERE user_id = ? OR expires_at < ?").run(user.id, now());
  const token = randomToken();
  const expires = new Date(Date.now() + minutes * 60 * 1000);
  db()
    .prepare("INSERT INTO password_resets (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .run(hashToken(token, "password-reset"), user.id, now(), expires.toISOString());
  return { token, user };
}

/**
 * An invitation for an account added without a password: the same one-time
 * link, there to choose the account's first password, valid for a week.
 */
export function createInvitation(email: string): { token: string; user: Account } | null {
  return createPasswordReset(email, INVITE_LINK_DAYS * 24 * 60);
}

/**
 * True while an account added by invitation has not chosen a password yet and
 * still has a link that works. "Forgot your password?" sends such an account
 * nothing: a new link would replace the invitation, so anyone who knew the
 * address could cancel it.
 */
export function invitationPending(email: string): boolean {
  const row = db()
    .prepare(
      `SELECT 1 AS pending
         FROM users u JOIN password_resets r ON r.user_id = u.id
        WHERE u.email = ? AND u.password_hash = '' AND r.expires_at > ?`,
    )
    .get(email.trim().toLowerCase(), now());
  return row !== undefined;
}

/** The account a reset link belongs to, while the link is still good. */
export function passwordResetUser(token: string): Account | null {
  if (!token) return null;
  return toAccount(
    db()
      .prepare(
        `SELECT ${ACCOUNT_COLUMNS}
           FROM password_resets r JOIN users u ON u.id = r.user_id
          WHERE r.token_hash = ? AND r.expires_at > ?`,
      )
      .get(hashToken(token, "password-reset"), now()),
  );
}

/**
 * Sets a new password through a reset link. The link is used up (setPassword
 * removes every reset link for the account) and every session for the account
 * is signed out. Null when the link is unknown, used or expired. The account
 * returned is as it was before, so `invited` says whether this was its first
 * password.
 */
export function resetPassword(token: string, password: string): Account | null {
  const user = passwordResetUser(token);
  if (!user) return null;
  setPassword(user.id, password);
  return user;
}

/*
 * A small in-memory brake for the reset forms: allows `limit` calls per `key`
 * within `windowMs`, and returns true for any call beyond that. Callers key it
 * by what they protect (an IP address, an email address) and call it whether
 * or not an account exists — which keeps the brake itself from revealing that.
 * A refused call is not counted, so retrying while blocked cannot stretch the
 * block: it lifts `windowMs` after the last call that was let through. Windows
 * are at most an hour.
 */
const attempts = new Map<string, number[]>();
const LONGEST_WINDOW_MS = 60 * 60 * 1000;

export function rateLimited(key: string, limit: number, windowMs: number): boolean {
  const time = Date.now();
  const recent = (attempts.get(key) ?? []).filter((seen) => seen > time - windowMs);
  if (recent.length >= limit) {
    attempts.set(key, recent);
    return true;
  }
  recent.push(time);
  attempts.set(key, recent);
  if (attempts.size > 5000) {
    /* Forget keys with nothing in the last hour, so the map cannot grow without end. */
    for (const [name, times] of attempts) if (times[times.length - 1] <= time - LONGEST_WINDOW_MS) attempts.delete(name);
  }
  return false;
}

/* ---------------------------------------------------------------- users -- */

export function listUsers(): Account[] {
  return db()
    .prepare(`SELECT ${ACCOUNT_COLUMNS} FROM users u ORDER BY u.created_at`)
    .all()
    .map((row) => toAccount(row) as Account);
}

export function getUser(userId: number): Account | null {
  return toAccount(db().prepare(`SELECT ${ACCOUNT_COLUMNS} FROM users u WHERE u.id = ?`).get(userId));
}

/** Why the portal refuses to remove or demote its last Administrator. */
export const LAST_ADMIN_ERROR =
  "This is the only Administrator, and the portal must always have one. Make someone else an Administrator first.";

/** True for the only Administrator account, which can be neither removed nor made an Editor. */
export function isLastAdmin(userId: number): boolean {
  const row = db()
    .prepare("SELECT role, (SELECT COUNT(*) FROM users WHERE role = 'admin') AS admins FROM users WHERE id = ?")
    .get(userId) as { role: string; admins: number } | undefined;
  return row?.role === "admin" && row.admins <= 1;
}

/**
 * Changes an account's name, email and role. A new email address cancels any
 * reset or invitation link sent to the old one, which may have been a
 * mistyped address that someone else reads. Throws on an email another account
 * has (a UNIQUE error) and on making the last Administrator an Editor.
 */
export function updateUser(userId: number, changes: { name: string; email: string; role: Role }): void {
  const before = getUser(userId);
  if (!before) return;
  if (changes.role !== "admin" && isLastAdmin(userId)) throw new Error(LAST_ADMIN_ERROR);
  const email = changes.email.trim().toLowerCase();
  db()
    .prepare("UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?")
    .run(changes.name.trim(), email, changes.role, userId);
  if (email !== before.email) db().prepare("DELETE FROM password_resets WHERE user_id = ?").run(userId);
}

/** Removes an account, with its sessions and links. Throws for the last Administrator. */
export function deleteUser(userId: number): void {
  if (isLastAdmin(userId)) throw new Error(LAST_ADMIN_ERROR);
  db().prepare("DELETE FROM users WHERE id = ?").run(userId);
}

/*
 * A small in-memory brake on password guessing, counted on failed sign-ins:
 * 8 per email address from one IP address, and 30 per IP address whatever the
 * email, so trying a new address each time does not get round it. A count
 * lapses 15 minutes after its last failure; an attempt refused by the brake is
 * not counted, so retrying while blocked cannot stretch the block. Keys are
 * SHA-256 hashes, so an entry stays small however long the address sent, and
 * lapsed entries are dropped once there are many.
 */
const SIGN_IN_WINDOW_MS = 15 * 60 * 1000;
const FAILURES_PER_EMAIL_AND_IP = 8;
const FAILURES_PER_IP = 30;
const failures = new Map<string, { count: number; until: number }>();
/* Attempts whose password is being checked at this moment, by the same keys.
   The check runs off the main thread and other requests are answered
   meanwhile, so until it is done it counts towards the brake: otherwise
   attempts sent all at once would slip past. Entries last only as long as
   their checks. */
const checking = new Map<string, number>();

function brakeKeys(email: string, ip: string): string[] {
  /* A newline appears in neither an email address nor a header value, so no two pairs share a key. */
  return [fingerprint(`ip\n${ip}`), fingerprint(`email+ip\n${email.trim().toLowerCase()}\n${ip}`)];
}

function throttled(key: string, limit: number): boolean {
  const entry = failures.get(key);
  const failed = entry && entry.until > Date.now() ? entry.count : 0;
  return failed + (checking.get(key) ?? 0) >= limit;
}

function noteFailure(key: string): void {
  const time = Date.now();
  const entry = failures.get(key);
  failures.set(key, { count: entry && entry.until > time ? entry.count + 1 : 1, until: time + SIGN_IN_WINDOW_MS });
  if (failures.size > 5000) {
    /* Forget counts that have lapsed, so the map cannot grow without end. */
    for (const [name, old] of failures) if (old.until <= time) failures.delete(name);
  }
}

function noteChecking(keys: string[], change: 1 | -1): void {
  for (const key of keys) {
    const count = (checking.get(key) ?? 0) + change;
    if (count > 0) checking.set(key, count);
    else checking.delete(key);
  }
}

/** What a sign-in attempt came to; "throttled" attempts were refused without checking the password. */
export type SignInResult = "signed-in" | "wrong" | "throttled";

/**
 * Checks the email and password, and on a match starts a session (the cookie
 * is set here). `ip` is the visitor's address, for the brake above.
 */
export async function signIn(email: string, password: string, ip: string): Promise<SignInResult> {
  const keys = brakeKeys(email, ip);
  const [ipKey, emailAndIpKey] = keys;
  if (throttled(ipKey, FAILURES_PER_IP) || throttled(emailAndIpKey, FAILURES_PER_EMAIL_AND_IP)) return "throttled";

  ensureBootstrapUser();
  const address = email.trim().toLowerCase();
  const account = () =>
    db().prepare("SELECT id, password_hash FROM users WHERE email = ?").get(address) as
      | { id: number; password_hash: string }
      | undefined;
  const row = account();
  let matches = false;
  noteChecking(keys, 1);
  try {
    /* One scrypt whether the address is unknown, invited (no password yet) or
       a real account (verifyPassword), so the time taken does not tell them apart. */
    matches = await verifyPassword(password, row?.password_hash ?? "");
  } finally {
    noteChecking(keys, -1);
  }
  /* The account is read again: while the password was being checked it may
     have been removed, given a new password or a new address. */
  const still = account();
  if (!row || !matches || still?.id !== row.id || still.password_hash !== row.password_hash) {
    for (const key of keys) noteFailure(key);
    return "wrong";
  }
  failures.delete(emailAndIpKey);

  const token = randomToken();
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  db()
    .prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .run(hashToken(token), row.id, now(), expires.toISOString());
  db().prepare("UPDATE users SET last_login_at = ? WHERE id = ?").run(now(), row.id);
  db().prepare("DELETE FROM sessions WHERE expires_at < ?").run(now());
  logActivity(row.id, "signed in");

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
  return "signed-in";
}

export async function signOut(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) db().prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  store.delete(SESSION_COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const user = db()
    .prepare(
      `SELECT ${USER_COLUMNS}
         FROM sessions s JOIN users u ON u.id = s.user_id
        WHERE s.token_hash = ? AND s.expires_at > ?`,
    )
    .get(hashToken(token), now()) as User | undefined;
  return user ?? null;
}

/** Use at the top of every portal page and Server Action. */
export async function requireUser(): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  return user;
}

/**
 * `requireUser()` for what only Administrators may use: Users, Settings, and
 * connecting social media accounts. Anyone else is sent to the dashboard with
 * `refusal` as the error before the caller does anything, so an admin-only
 * Server Action that starts with this changes nothing. Every admin-only page,
 * Server Action and route calls it itself: hiding a link from Editors protects
 * nothing, since Server Actions are public HTTP endpoints.
 */
export async function requireAdmin(refusal: string): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect(`/admin?${new URLSearchParams({ error: refusal })}`);
  return user;
}
