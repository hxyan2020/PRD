import { requireOwner, privateJson } from "@/lib/auth";
import { sql } from "@/lib/db";
import { asDateString, asTimestamp } from "@/lib/format";
import { sgtDateString, sgtMinutesSinceMidnight } from "@/lib/time";
import {
  activeWeeklyReportFriday,
  formatWeeklyNotificationBody,
  weekRangeEndingFriday,
  weekRangeForFriday,
  type WeeklyGratitude,
  type WeeklySummary,
} from "@/lib/weekly";
import type { GratitudeSeverity, JournalEntry, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

const GRATITUDE_SEVS = new Set<GratitudeSeverity>(["P0", "P1", "P2", "P3", "P4"]);

function sgtDateFromTimestamp(value: string | Date | null | undefined): string | null {
  const iso = asTimestamp(value);
  if (!iso) return null;
  // finished_at is stored as timestamptz; convert to SGT calendar date via UTC+8.
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  return sgtDateString(new Date(ms));
}

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const today = sgtDateString();
  const url = new URL(request.url);
  const forHome = url.searchParams.get("mode") === "home";
  const { start, end } = forHome
    ? weekRangeForFriday(activeWeeklyReportFriday(today, sgtMinutesSinceMidnight()))
    : weekRangeEndingFriday(today);

  const finished = await sql<Task>(
    `select * from tasks
     where owner_key = $1 and status = 'done' and finished_at is not null
     order by finished_at desc`,
    [auth.owner],
  );

  const completed = finished.filter((row) => {
    const day = sgtDateFromTimestamp(row.finished_at);
    return day !== null && day >= start && day <= end;
  });

  const entries = (
    await sql<JournalEntry>(
      `select * from journal_entries
       where owner_key = $1
         and entry_date >= $2 and entry_date <= $3
         and gratitude_text <> ''
       order by entry_date asc`,
      [auth.owner, start, end],
    )
  ).map((row) => {
    const severity = (row.gratitude_severity as GratitudeSeverity) || "P2";
    return {
      entry_date: asDateString(row.entry_date),
      gratitude_text: row.gratitude_text,
      gratitude_severity: GRATITUDE_SEVS.has(severity) ? severity : "P2",
    } satisfies WeeklyGratitude;
  });

  const summary: WeeklySummary = {
    start,
    end,
    completedCount: completed.length,
    completedTitles: completed.map((t) => t.title),
    gratitudes: entries,
  };

  return privateJson({
    ...summary,
    notificationBody: formatWeeklyNotificationBody(summary),
    schedule: "Friday 17:00 SGT",
  });
}
