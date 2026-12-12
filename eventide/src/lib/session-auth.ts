import { createHash, randomBytes } from "node:crypto";
import { sql } from "./db";
import { hashPassword, isValidEmail, normalizeEmail, verifyPassword } from "./password";

export const SESSION_COOKIE = "duskline_sid";
const SESSION_DAYS = 30;

export type AuthUser = {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
  owner_key: string;
};

/** Default owner for a brand-new email/password signup. */
export function passwordOwnerKey(userId: string): string {
  return `local:email:${userId}`;
}

/** Journal owner for a password session (may be a linked Cursor owner). */
export function ownerKeyForUser(user: AuthUser): string {
  return user.owner_key || passwordOwnerKey(user.id);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function sessionExpiry(): Date {
  return new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
}

function mapUser(row: AuthUser): AuthUser {
  return {
    id: row.id,
    email: row.email,
    display_name: row.display_name,
    password_hash: row.password_hash,
    owner_key: row.owner_key || passwordOwnerKey(row.id),
  };
}

export async function findAuthUserById(id: string): Promise<AuthUser | null> {
  const rows = await sql<AuthUser>(`select * from auth_users where id = $1`, [id]);
  return rows[0] ? mapUser(rows[0]) : null;
}

export async function findAuthUserByEmail(emailRaw: string): Promise<AuthUser | null> {
  const email = normalizeEmail(emailRaw);
  if (!email) return null;
  const rows = await sql<AuthUser>(
    `select * from auth_users where lower(email) = lower($1)`,
    [email],
  );
  return rows[0] ? mapUser(rows[0]) : null;
}

export async function findAuthUserByOwnerKey(ownerKey: string): Promise<AuthUser | null> {
  if (!ownerKey) return null;
  const rows = await sql<AuthUser>(`select * from auth_users where owner_key = $1`, [ownerKey]);
  return rows[0] ? mapUser(rows[0]) : null;
}

export async function createUser(input: {
  email: string;
  password: string;
  name?: string;
  ownerKey?: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) return { ok: false, error: "Enter a valid email address." };
  if (input.password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  const existing = await findAuthUserByEmail(email);
  if (existing) return { ok: false, error: "An account with that email already exists." };

  const id = crypto.randomUUID();
  const owner_key = input.ownerKey?.trim() || passwordOwnerKey(id);
  const ownerTaken = await findAuthUserByOwnerKey(owner_key);
  if (ownerTaken) {
    return { ok: false, error: "This account already has a password." };
  }

  const password_hash = hashPassword(input.password);
  const display_name = (input.name ?? "").trim() || email.split("@")[0] || "Traveler";
  await sql(
    `insert into auth_users (id, email, password_hash, display_name, owner_key)
     values ($1, $2, $3, $4, $5)`,
    [id, email, password_hash, display_name, owner_key],
  );
  const user = await findAuthUserById(id);
  if (!user) return { ok: false, error: "Could not create account." };
  return { ok: true, user };
}

export async function authenticateUser(
  emailRaw: string,
  password: string,
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const email = normalizeEmail(emailRaw);
  if (!isValidEmail(email) || !password) {
    return { ok: false, error: "Email and password are required." };
  }
  const user = await findAuthUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return { ok: false, error: "Incorrect email or password." };
  }
  return { ok: true, user };
}

export async function changePassword(input: {
  userId: string;
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (input.newPassword.length < 8) {
    return { ok: false, error: "New password must be at least 8 characters." };
  }
  if (input.newPassword === input.currentPassword) {
    return { ok: false, error: "Choose a new password different from the current one." };
  }
  const user = await findAuthUserById(input.userId);
  if (!user) return { ok: false, error: "Account not found." };
  if (!verifyPassword(input.currentPassword, user.password_hash)) {
    return { ok: false, error: "Current password is incorrect." };
  }
  const password_hash = hashPassword(input.newPassword);
  await sql(
    `update auth_users set password_hash = $1, updated_at = now() where id = $2`,
    [password_hash, user.id],
  );
  return { ok: true };
}

/**
 * Cursor / passkey session users create their first password and keep the same
 * journal owner_key so existing notes stay attached.
 */
export async function createPasswordForOwner(input: {
  ownerKey: string;
  email: string;
  password: string;
  name?: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const existingOwner = await findAuthUserByOwnerKey(input.ownerKey);
  if (existingOwner) {
    return { ok: false, error: "This account already has a password. Sign in with email to change it." };
  }
  return createUser({
    email: input.email,
    password: input.password,
    name: input.name,
    ownerKey: input.ownerKey,
  });
}

export async function createSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = sessionExpiry();
  await sql(
    `insert into auth_sessions (id, user_id, token_hash, expires_at)
     values ($1, $2, $3, $4)`,
    [crypto.randomUUID(), userId, tokenHash, expiresAt.toISOString()],
  );
  return { token, expiresAt };
}

export async function destroySession(token: string | undefined | null): Promise<void> {
  if (!token) return;
  await sql(`delete from auth_sessions where token_hash = $1`, [hashToken(token)]);
}

export async function userFromSessionToken(
  token: string | undefined | null,
): Promise<AuthUser | null> {
  if (!token) return null;
  const rows = await sql<AuthUser & { expires_at: string }>(
    `select u.*, s.expires_at
     from auth_sessions s
     join auth_users u on u.id = s.user_id
     where s.token_hash = $1`,
    [hashToken(token)],
  );
  const row = rows[0];
  if (!row) return null;
  if (Date.parse(String(row.expires_at)) <= Date.now()) {
    await sql(`delete from auth_sessions where token_hash = $1`, [hashToken(token)]);
    return null;
  }
  return mapUser(row);
}

export function readSessionCookie(request: Request): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [rawName, ...rest] = part.trim().split("=");
    if (rawName === SESSION_COOKIE) {
      return decodeURIComponent(rest.join("=") || "");
    }
  }
  return null;
}

export function sessionCookieHeader(token: string, expiresAt: Date): string {
  const secure =
    process.env.VERCEL === "1" || process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Expires=${expiresAt.toUTCString()}${secure}`;
}

export function clearSessionCookieHeader(): string {
  const secure =
    process.env.VERCEL === "1" || process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
