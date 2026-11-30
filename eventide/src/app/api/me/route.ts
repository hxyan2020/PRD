import { requireOwner, privateJson } from "@/lib/auth";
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

  const now = new Date();
  const mins = sgtMinutesSinceMidnight(now);

  return privateJson({
    name: auth.name,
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
