import { loadActivity, logActivity } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const limit = Number(url.searchParams.get("limit") || 80);
  const activity = await loadActivity(auth.owner, Number.isFinite(limit) ? limit : 80);
  return privateJson({ activity });
}

/** Optional client-side interaction breadcrumbs (UI opens, notification permission, etc.). */
export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { action?: string; summary?: string; detail?: unknown };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const action = (body.action ?? "").trim().slice(0, 64);
  const summary = (body.summary ?? "").trim().slice(0, 400);
  if (!action || !summary) {
    return privateJson({ error: "action and summary are required." }, 400);
  }
  if (!action.startsWith("ui.")) {
    return privateJson({ error: "Client logs must use ui.* actions." }, 400);
  }

  const entry = await logActivity(auth.owner, action, summary, body.detail ?? {});
  return privateJson({ entry }, 201);
}
