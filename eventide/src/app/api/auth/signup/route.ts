import { logActivity, touchProfile } from "@/lib/activity";
import { privateJson } from "@/lib/auth";
import {
  createSession,
  createUser,
  passwordOwnerKey,
  sessionCookieHeader,
} from "@/lib/session-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let body: { email?: string; password?: string; name?: string };
    try {
      body = await request.json();
    } catch {
      return privateJson({ error: "Invalid JSON" }, 400);
    }

    const created = await createUser({
      email: body.email ?? "",
      password: body.password ?? "",
      name: body.name,
    });
    if (!created.ok) return privateJson({ error: created.error }, 400);

    const { token, expiresAt } = await createSession(created.user.id);
    const owner = passwordOwnerKey(created.user.id);
    await touchProfile({
      owner,
      name: created.user.display_name,
      email: created.user.email,
      sub: `email:${created.user.id}`,
    });
    await logActivity(owner, "auth.signup", `Account created for ${created.user.email}`, {
      email: created.user.email,
    });

    return new Response(
      JSON.stringify({
        ok: true,
        message: "Account created. You’re signed in.",
        name: created.user.display_name,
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
  } catch (error) {
    console.error("auth.signup failed", error);
    return privateJson(
      { error: "Could not create account. Please try again in a moment." },
      500,
    );
  }
}
