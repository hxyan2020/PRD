import {
  clearSessionCookieHeader,
  destroySession,
  readSessionCookie,
} from "@/lib/session-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await destroySession(readSessionCookie(request));
  return new Response(JSON.stringify({ ok: true, message: "Signed out." }), {
    status: 200,
    headers: {
      "content-type": "application/json",
      "cache-control": "private, no-store",
      "set-cookie": clearSessionCookieHeader(),
    },
  });
}
