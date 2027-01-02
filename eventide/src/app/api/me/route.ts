import { loadActivity, logActivity, touchProfile } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import { persistenceMode } from "@/lib/db";
import { findAuthUserByOwnerKey } from "@/lib/session-auth";
import { dayMarkForDate, restDayInfo, restDayMessage } from "@/lib/sg-calendar";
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
  // Local/smoke only: pretend a calendar day to verify rest-day UX.
  const forced = process.env.EVENTIDE_FORCE_DATE?.trim() ?? "";
  const allowForce =
    process.env.EVENTIDE_ALLOW_SEED === "1" || persistenceMode() === "local-file";
  const today =
    allowForce && /^\d{4}-\d{2}-\d{2}$/.test(forced) ? forced : sgtDateString(now);
  const rest = restDayInfo(today);
  const dayMark = dayMarkForDate(today);
  const promptsActive = !rest.restDay;

  const linkedPassword = await findAuthUserByOwnerKey(auth.owner);
  const hasPassword = auth.authMethod === "password" || Boolean(linkedPassword);

  return privateJson({
    name: auth.name,
    email: auth.email || profile.email || linkedPassword?.email || null,
    simulated: auth.simulated,
    authMethod: auth.authMethod,
    hasPassword,
    persistence: persistenceMode(),
    stayLoggedIn: true,
    profile: {
      firstSeenAt: profile.first_seen_at,
      lastSeenAt: profile.last_seen_at,
      visitCount: profile.visit_count,
    },
    activity,
    todaySgt: today,
    minutesSgt: mins,
    restDay: rest.restDay,
    restReason: rest.reason,
    restLabel: rest.label,
    restWeekend: rest.weekend,
    restMessage: restDayMessage(rest),
    dayMark: dayMark
      ? {
          kind: dayMark.kind,
          mark: dayMark.mark,
          detail: dayMark.detail,
          weekend: dayMark.weekend,
        }
      : null,
    promptsActive,
    // Never nudge for input on weekends / Singapore public holidays.
    eveningDue: promptsActive && mins >= EVENING_PROMPT_MINUTES,
    morningWindow:
      promptsActive &&
      mins >= MORNING_GRATITUDE_MINUTES &&
      mins < MORNING_GRATITUDE_MINUTES + 90,
    schedules: {
      eveningPrompt: "22:00 SGT weekdays",
      morningGratitude: "07:15 SGT weekdays",
      weeklyReview: "Friday 17:00 SGT",
      weeklyReviewMinutes: WEEKLY_SUMMARY_MINUTES,
      skipPromptsOn: "Weekends and Singapore public holidays",
    },
  });
}
