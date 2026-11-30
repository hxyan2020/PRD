import { logActivity } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import { normalizeOwnerSettings } from "@/lib/settings";
import { loadOwnerSettings, saveOwnerSettings } from "@/lib/settings-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const settings = await loadOwnerSettings(auth.owner);
  return privateJson({ settings });
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: {
    scoreWeights?: unknown;
    gratitudeMorningDays?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const current = await loadOwnerSettings(auth.owner);
  const next = normalizeOwnerSettings({
    scoreWeights: body.scoreWeights ?? current.scoreWeights,
    gratitudeMorningDays: body.gratitudeMorningDays ?? current.gratitudeMorningDays,
  });
  const settings = await saveOwnerSettings(auth.owner, next);
  await logActivity(auth.owner, "settings.update", "Updated score and gratitude settings", {
    scoreWeights: settings.scoreWeights,
    gratitudeMorningDays: settings.gratitudeMorningDays,
  });
  return privateJson({ settings, message: "Settings saved." });
}
