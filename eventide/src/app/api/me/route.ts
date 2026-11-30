import { loadActivity, logActivity, touchProfile } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import { persistenceMode } from "@/lib/db";
import {
  sgtDateString,
  sgtMinutesSinceMidnight,
  EVENING_PROMPT_MINUTES,
  MORNING_GRATITUDE_MINUTES,
} from "@/lib/time";
import { WEEKLY_SUMMARY_MINUTES } from "@/lib/weekly";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const { profile, newSession } = await touchProfile({
    owner: auth.owner,
    name: auth.name,
    email: auth.email,
    sub: auth.sub,
  });

  if (newSession) {
    await logActivity(
      auth.owner,
      "session.resume",
      auth.simulated
        ? "Local session resumed (simulated Cursor identity)."
        : "Signed-in session resumed — journal stays attached to your Cursor account.",
      {
        visitCount: profile.visit_count,
        persistence: persistenceMode(),
        simulated: auth.simulated,
      },
    );
  }

  const activity = await loadActivity(auth.owner, 40);
  const now = new Date();
  const mins = sgtMinutesSinceMidnight(now);

  return privateJson({
    name: auth.name,
    email: auth.email || profile.email || null,
    simulated: auth.simulated,
    persistence: persistenceMode(),
    stayLoggedIn: true,
    profile: {
      firstSeenAt: profile.first_seen_at,
      lastSeenAt: profile.last_seen_at,
      visitCount: profile.visit_count,
    },
    activity,
    todaySgt: sgtDateString(now),
    minutesSgt: mins,
    eveningDue: mins >= EVENING_PROMPT_MINUTES,
    morningWindow: mins >= MORNING_GRATITUDE_MINUTES && mins < MORNING_GRATITUDE_MINUTES + 90,
    schedules: {
      eveningPrompt: "22:00 SGT",
      morningGratitude: "07:15 SGT",
      weeklyReview: "Friday 17:00 SGT",
      weeklyReviewMinutes: WEEKLY_SUMMARY_MINUTES,
    },
  });
}
