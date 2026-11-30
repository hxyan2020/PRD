"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { dateLabel, severityClass } from "./eventide-ui";
import { HomeSummaryCharts } from "./HomeSummaryCharts";
import { plainTextFromHtml } from "@/lib/rich-text";
import {
  filterFinishedByRange,
  finishedGroupsByDate,
  type FinishedRange,
} from "@/lib/home-tasks";
import {
  buildDaySummaryPoint,
  buildWeekSummaryPoints,
} from "@/lib/home-summary";
import type { ScoreJournalEntry } from "@/lib/score-history";
import { sgtDateString } from "@/lib/time";
import type { Task } from "@/lib/types";
import type { WorkTimeJournalEntry } from "@/lib/work-time";
import {
  type WeeklyGratitude,
  type WeeklySummary,
} from "@/lib/weekly";

type HomeWeeklyPayload = WeeklySummary & {
  notificationBody?: string;
  schedule?: string;
};

type Props = {
  finished?: Task[];
  today?: string;
  scoreHistory?: ScoreJournalEntry[];
  categoryLabels?: Record<string, string>;
};

export function HomeWeeklyReport({
  finished = [],
  today: todayProp,
  scoreHistory = [],
  categoryLabels = {},
}: Props) {
  const today = todayProp || sgtDateString();
  const [report, setReport] = useState<HomeWeeklyPayload | null>(null);
  const [workHistory, setWorkHistory] = useState<WorkTimeJournalEntry[]>([]);
  const [range, setRange] = useState<FinishedRange>("week");

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [weekRes, workRes] = await Promise.all([
          fetch("/api/weekly-summary?mode=home", { cache: "no-store" }),
          fetch("/api/work-time", { cache: "no-store" }),
        ]);
        if (weekRes.ok) {
          const data = (await weekRes.json()) as HomeWeeklyPayload;
          if (!cancelled && data?.end) setReport(data);
        }
        if (workRes.ok) {
          const json = (await workRes.json()) as { history?: WorkTimeJournalEntry[] };
          if (!cancelled) setWorkHistory(json.history ?? []);
        }
      } catch {
        // Non-blocking: Home still works without summary fetches.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [finished.length, today, scoreHistory.length]);

  const filtered = useMemo(
    () => filterFinishedByRange(finished, range, today),
    [finished, range, today],
  );
  const groups = useMemo(() => finishedGroupsByDate(filtered), [filtered]);

  const dayPoint = useMemo(
    () => buildDaySummaryPoint(finished, scoreHistory, workHistory, today),
    [finished, scoreHistory, workHistory, today],
  );
  const weekPoints = useMemo(
    () => buildWeekSummaryPoints(finished, scoreHistory, workHistory, today),
    [finished, scoreHistory, workHistory, today],
  );

  const gratitudePreviews = (report?.gratitudes ?? [])
    .map((g: WeeklyGratitude) => ({
      ...g,
      preview: plainTextFromHtml(g.gratitude_text).trim(),
    }))
    .filter((g) => g.preview);

  const weekLabel =
    report != null
      ? `${dateLabel(report.start)} – ${dateLabel(report.end)}`
      : weekPoints.length > 0
        ? `${dateLabel(weekPoints[0].date)} – ${dateLabel(weekPoints[weekPoints.length - 1].date)}`
        : "This week";

  return (
    <aside className="home-weekly-report" aria-label="Progress summary">
      <div className="home-weekly-report-head">
        <div>
          <p className="home-weekly-kicker">Progress · live</p>
          <h4>{range === "day" ? dateLabel(today) : weekLabel}</h4>
        </div>
        <div className="range-tabs" role="tablist" aria-label="Home summary range">
          <button
            type="button"
            role="tab"
            aria-selected={range === "day"}
            className={range === "day" ? "range-tab active" : "range-tab"}
            onClick={() => setRange("day")}
          >
            Day
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={range === "week"}
            className={range === "week" ? "range-tab active" : "range-tab"}
            onClick={() => setRange("week")}
          >
            Week
          </button>
        </div>
      </div>

      <HomeSummaryCharts
        range={range === "day" ? "day" : "week"}
        dayPoint={dayPoint}
        weekPoints={weekPoints}
        categoryLabels={categoryLabels}
      />

      <p className="home-weekly-tasks">
        {filtered.length === 0
          ? range === "day"
            ? "No tasks finished today yet."
            : "No tasks finished this week yet."
          : filtered.length === 1
            ? "1 task finished."
            : `${filtered.length} tasks finished.`}
      </p>

      {groups.length > 0 && range === "week" ? (
        <div className="home-finished-groups">
          {groups.map((group) => (
            <div key={group.date} className="home-finished-group">
              <p className="home-finished-date">
                <time dateTime={group.date}>{dateLabel(group.date)}</time>
                <span>
                  {group.tasks.length} {group.tasks.length === 1 ? "task" : "tasks"}
                </span>
              </p>
              <ul className="home-weekly-task-list">
                {group.tasks.slice(0, 4).map((task) => (
                  <li key={task.id}>{plainTextFromHtml(task.title) || task.title}</li>
                ))}
                {group.tasks.length > 4 ? (
                  <li className="home-weekly-more">+{group.tasks.length - 4} more</li>
                ) : null}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      {range === "week" ? (
        <>
          <p className="home-weekly-gratitude-label">
            {gratitudePreviews.length === 0
              ? "No gratitude lodged this week yet."
              : gratitudePreviews.length === 1
                ? "1 gratitude lodged"
                : `${gratitudePreviews.length} gratitudes lodged`}
          </p>
          {gratitudePreviews.length > 0 ? (
            <ul className="home-weekly-gratitude-list">
              {gratitudePreviews.slice(0, 4).map((g) => (
                <li key={`${g.entry_date}-${g.gratitude_severity}`}>
                  <span className={severityClass(g.gratitude_severity)}>{g.gratitude_severity}</span>
                  <span>{g.preview.length > 90 ? `${g.preview.slice(0, 87)}…` : g.preview}</span>
                </li>
              ))}
              {gratitudePreviews.length > 4 ? (
                <li className="home-weekly-more">+{gratitudePreviews.length - 4} more</li>
              ) : null}
            </ul>
          ) : null}
        </>
      ) : null}

      <div className="cta-row finished-history-cta">
        <Link className="btn-secondary" href="/finished">
          View all history
        </Link>
      </div>
    </aside>
  );
}
