import { createHash, randomBytes } from "node:crypto";
import { sql } from "./db";
import { hashPassword, isValidEmail, normalizeEmail, verifyPassword } from "./password";

export const SESSION_COOKIE = "eventide_sid";
const SESSION_DAYS = 30;

export type AuthUser = {
  id: string;
  email: string;
  display_name: string;
  password_hash: string;
};

export function passwordOwnerKey(userId: string): string {
  return `local:email:${userId}`;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function sessionExpiry(): Date {
  return new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
}

export async function createUser(input: {
  email: string;
  password: string;
  name?: string;
}): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const email = normalizeEmail(input.email);
  if (!isValidEmail(email)) return { ok: false, error: "Enter a valid email address." };
  if (input.password.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters." };
  }
  const existing = await sql<AuthUser>(
    `select * from auth_users where lower(email) = lower($1)`,
    [email],
  );
  if (existing[0]) return { ok: false, error: "An account with that email already exists." };

  const id = crypto.randomUUID();
  const password_hash = hashPassword(input.password);
  const display_name = (input.name ?? "").trim() || email.split("@")[0] || "Traveler";
  await sql(
    `insert into auth_users (id, email, password_hash, display_name)
     values ($1, $2, $3, $4)`,
    [id, email, password_hash, display_name],
  );
  const rows = await sql<AuthUser>(`select * from auth_users where id = $1`, [id]);
  return { ok: true, user: rows[0] };
}

export async function authenticateUser(
  emailRaw: string,
  password: string,
): Promise<{ ok: true; user: AuthUser } | { ok: false; error: string }> {
  const email = normalizeEmail(emailRaw);
  if (!isValidEmail(email) || !password) {
    return { ok: false, error: "Email and password are required." };
  }
  const rows = await sql<AuthUser>(
    `select * from auth_users where lower(email) = lower($1)`,
    [email],
  );
  const user = rows[0];
  if (!user || !verifyPassword(password, user.password_hash)) {
    return { ok: false, error: "Incorrect email or password." };
  }
  return { ok: true, user };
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
  return {
    id: row.id,
    email: row.email,
    display_name: row.display_name,
    password_hash: row.password_hash,
  };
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
