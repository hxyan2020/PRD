import { requireOwner, privateJson } from "@/lib/auth";
import { recordTodayScore, upsertDailyScore } from "@/lib/score-history";
import { scoreBand, type DailyScore } from "@/lib/score";
import { sgtDateString } from "@/lib/time";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const today = sgtDateString();
  const recorded = await recordTodayScore(auth.owner, today);
  return privateJson({
    today,
    dailyScore: recorded.dailyScore,
    todayEntry: recorded.todayEntry,
    scoreHistory: recorded.scoreHistory,
  });
}

/** Force a refresh/upsert of today's score journal row. */
export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: {
    seedHistory?: {
      scoreDate: string;
      score: number;
      earned?: number;
      possible?: number;
      completedCount?: number;
      openCount?: number;
    }[];
  } = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  // Local/smoke only: seed prior journal days without affecting published apps.
  if (process.env.EVENTIDE_ALLOW_SEED === "1" && Array.isArray(body.seedHistory)) {
    for (const row of body.seedHistory) {
      if (!row?.scoreDate || !/^\d{4}-\d{2}-\d{2}$/.test(row.scoreDate)) continue;
      const score = Math.max(0, Math.min(100, Math.round(Number(row.score) || 0)));
      const daily: DailyScore = {
        score,
        band: scoreBand(score),
        earned: Number(row.earned) || 0,
        possible: Number(row.possible) || 0,
        completedCount: Number(row.completedCount) || 0,
        openCount: Number(row.openCount) || 0,
      };
      await upsertDailyScore(auth.owner, row.scoreDate, daily);
    }
  }

  const today = sgtDateString();
  const recorded = await recordTodayScore(auth.owner, today);
  return privateJson({
    today,
    dailyScore: recorded.dailyScore,
    todayEntry: recorded.todayEntry,
    scoreHistory: recorded.scoreHistory,
    message: "Daily score journal updated.",
  });
}
