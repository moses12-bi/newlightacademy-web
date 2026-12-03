/**
 * Password hashing, session tokens and at-rest encryption for stored secrets.
 * Everything here is Node's own `crypto` — no third-party dependency.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { dataDir } from "./db";

/**
 * The key everything else is derived from. `SESSION_SECRET` in production; if it
 * is unset, a random one is generated once and kept in the data directory so a
 * restart does not sign everyone out or orphan the encrypted settings.
 */
function masterSecret(): string {
  const fromEnv = process.env.SESSION_SECRET;
  if (fromEnv && fromEnv.length >= 16) return fromEnv;
  const file = path.join(dataDir(), ".session-secret");
  try {
    return fs.readFileSync(file, "utf8").trim();
  } catch {
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(file, generated, { mode: 0o600 });
    return generated;
  }
}

function derivedKey(purpose: string): Buffer {
  return crypto.createHash("sha256").update(`${purpose}:${masterSecret()}`).digest();
}

/* scrypt with a per-password salt: `scrypt$<salt>$<hash>`. */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt$${salt.toString("base64")}$${hash.toString("base64")}`;
}

/* scrypt on libuv's thread pool, so checking a password never holds up the
   one thread that answers every request. */
function scrypt(password: string, salt: Buffer, length: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, length, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

/* Checked against instead of a stored hash that cannot be used — an invited
   account's empty one, or none at all for an unknown address — so that every
   check costs the same single scrypt as a real one (same salt and hash
   lengths). Random bytes, made once; the answer for it is always false. */
let standIn: { salt: Buffer; hash: Buffer } | undefined;

/**
 * True when `password` matches `stored`. Always exactly one scrypt, whatever
 * `stored` is, so the time taken does not tell whether there was a usable
 * password to check against.
 */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltB64, hashB64] = stored.split("$");
  const salt = Buffer.from(saltB64 ?? "", "base64");
  const expected = Buffer.from(hashB64 ?? "", "base64");
  const usable = scheme === "scrypt" && salt.length > 0 && expected.length > 0;
  standIn ??= { salt: crypto.randomBytes(16), hash: crypto.randomBytes(64) };
  const against = usable ? { salt, hash: expected } : standIn;
  const actual = await scrypt(password, against.salt, against.hash.length);
  return crypto.timingSafeEqual(against.hash, actual) && usable;
}

/** SHA-256 of `text`, base64url: a short fixed-size key for in-memory maps, whatever the input's length. */
export function fingerprint(text: string): string {
  return crypto.createHash("sha256").update(text).digest("base64url");
}

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

/** A 6-digit sign-in code, every one equally likely ("004217" included). */
export function randomCode(): string {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

/** Constant-time comparison of two hex digests. */
export function sameDigest(a: string, b: string): boolean {
  const left = Buffer.from(a, "hex");
  const right = Buffer.from(b, "hex");
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

/**
 * Session tokens are stored hashed, so a leaked database cannot be replayed as
 * cookies. Password-reset links use the same scheme under their own key
 * (`purpose`), so neither kind of token can stand in for the other.
 */
export function hashToken(token: string, purpose: "session" | "password-reset" | "sign-in" | "sign-in-code" = "session"): string {
  return crypto.createHmac("sha256", derivedKey(purpose)).update(token).digest("hex");
}

/** AES-256-GCM for API tokens and passwords kept in the settings table. */
export function encrypt(plain: string): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", derivedKey("settings"), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return `enc:${iv.toString("base64")}:${cipher.getAuthTag().toString("base64")}:${data.toString("base64")}`;
}

export function decrypt(stored: string): string {
  if (!stored.startsWith("enc:")) return stored;
  const [, ivB64, tagB64, dataB64] = stored.split(":");
  const decipher = crypto.createDecipheriv("aes-256-gcm", derivedKey("settings"), Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(dataB64, "base64")), decipher.final()]).toString("utf8");
}
