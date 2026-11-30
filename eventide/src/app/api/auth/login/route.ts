import { logActivity, touchProfile } from "@/lib/activity";
import { privateJson } from "@/lib/auth";
import {
  authenticateUser,
  createSession,
  passwordOwnerKey,
  sessionCookieHeader,
} from "@/lib/session-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    let body: { email?: string; password?: string };
    try {
      body = await request.json();
    } catch {
      return privateJson({ error: "Invalid JSON" }, 400);
    }

    const auth = await authenticateUser(body.email ?? "", body.password ?? "");
    if (!auth.ok) return privateJson({ error: auth.error }, 401);

    const { token, expiresAt } = await createSession(auth.user.id);
    const owner = passwordOwnerKey(auth.user.id);
    await touchProfile({
      owner,
      name: auth.user.display_name,
      email: auth.user.email,
      sub: `email:${auth.user.id}`,
    });
    await logActivity(owner, "auth.login", `Signed in as ${auth.user.email}`, {
      email: auth.user.email,
    });

    return new Response(
      JSON.stringify({
        ok: true,
        message: "Signed in.",
        name: auth.user.display_name,
        email: auth.user.email,
      }),
      {
        status: 200,
        headers: {
          "content-type": "application/json",
          "cache-control": "private, no-store",
          "set-cookie": sessionCookieHeader(token, expiresAt),
        },
      },
    );
  } catch (error) {
    console.error("auth.login failed", error);
    return privateJson(
      { error: "Sign-in failed. Please try again in a moment." },
      500,
    );
  }
}
