import { logActivity } from "@/lib/activity";
import { privateJson, requireOwner } from "@/lib/auth";
import { isValidEmail, normalizeEmail } from "@/lib/password";
import {
  changePassword,
  createPasswordForOwner,
  createSession,
  findAuthUserByOwnerKey,
  ownerKeyForUser,
  readSessionCookie,
  sessionCookieHeader,
  userFromSessionToken,
} from "@/lib/session-auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const linked = await findAuthUserByOwnerKey(auth.owner);
  const sessionUser = await userFromSessionToken(readSessionCookie(request));
  const hasPassword = Boolean(linked || sessionUser || auth.authMethod === "password");

  return privateJson({
    hasPassword,
    authMethod: auth.authMethod,
    email: auth.email || linked?.email || null,
    canCreatePassword: auth.authMethod === "cursor" && !linked,
    canChangePassword: Boolean(linked || sessionUser || auth.authMethod === "password"),
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: {
    currentPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
    email?: string;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const newPassword = body.newPassword ?? "";
  const confirmPassword = body.confirmPassword ?? "";
  if (newPassword.length < 8) {
    return privateJson({ error: "Password must be at least 8 characters." }, 400);
  }
  if (confirmPassword && confirmPassword !== newPassword) {
    return privateJson({ error: "New password and confirmation do not match." }, 400);
  }

  const linked = await findAuthUserByOwnerKey(auth.owner);
  const sessionUser = await userFromSessionToken(readSessionCookie(request));
  const passwordUser = sessionUser ?? linked;

  // Existing password account → change (requires current password).
  if (passwordUser) {
    const result = await changePassword({
      userId: passwordUser.id,
      currentPassword: body.currentPassword ?? "",
      newPassword,
    });
    if (!result.ok) return privateJson({ error: result.error }, 400);
    await logActivity(auth.owner, "auth.password_change", "Password updated.", {
      email: passwordUser.email,
    });
    return privateJson({
      ok: true,
      mode: "change",
      message: "Password updated.",
      hasPassword: true,
    });
  }

  // Cursor / passkey session with no password yet → create one, keep same owner.
  if (auth.authMethod !== "cursor") {
    return privateJson({ error: "Could not update password for this session." }, 400);
  }

  const email = normalizeEmail(body.email || auth.email || "");
  if (!isValidEmail(email)) {
    return privateJson(
      { error: "Enter the email you’ll use with this password." },
      400,
    );
  }

  const created = await createPasswordForOwner({
    ownerKey: auth.owner,
    email,
    password: newPassword,
    name: auth.name,
  });
  if (!created.ok) return privateJson({ error: created.error }, 400);

  const { token, expiresAt } = await createSession(created.user.id);
  await logActivity(
    ownerKeyForUser(created.user),
    "auth.password_create",
    `Password created for ${created.user.email}`,
    { email: created.user.email, via: "cursor" },
  );

  return new Response(
    JSON.stringify({
      ok: true,
      mode: "create",
      message: "Password created. You can also sign in with email and password.",
      hasPassword: true,
      email: created.user.email,
    }),
    {
      status: 201,
      headers: {
        "content-type": "application/json",
        "cache-control": "private, no-store",
        "set-cookie": sessionCookieHeader(token, expiresAt),
      },
    },
  );
}
