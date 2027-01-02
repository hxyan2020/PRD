"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { dateLabel, severityClass } from "./duskline-ui";
import { HomeSummaryCharts } from "./HomeSummaryCharts";
import { plainTextFromHtml } from "@/lib/rich-text";
import { finishedGroupsByDate } from "@/lib/home-tasks";
import {
  buildProgressSummaryPoints,
  filterFinishedByProgressRange,
  type ProgressRange,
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

const RANGE_TABS: { id: ProgressRange; label: string }[] = [
  { id: "7d", label: "7 days" },
  { id: "30d", label: "1 month" },
  { id: "all", label: "All" },
];

const EMPTY_COPY: Record<ProgressRange, string> = {
  "7d": "No tasks finished in the past 7 days yet.",
  "30d": "No tasks finished in the past month yet.",
  all: "No tasks finished yet.",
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
  const [range, setRange] = useState<ProgressRange>("7d");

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

  const points = useMemo(
    () => buildProgressSummaryPoints(range, finished, scoreHistory, workHistory, today),
    [range, finished, scoreHistory, workHistory, today],
  );

  const filtered = useMemo(
    () =>
      filterFinishedByProgressRange(finished, range, scoreHistory, workHistory, today),
    [finished, range, scoreHistory, workHistory, today],
  );
  const groups = useMemo(() => finishedGroupsByDate(filtered), [filtered]);

  const gratitudePreviews = (report?.gratitudes ?? [])
    .map((g: WeeklyGratitude) => ({
      ...g,
      preview: plainTextFromHtml(g.gratitude_text).trim(),
    }))
    .filter((g) => g.preview);

  const rangeLabel =
    points.length > 0
      ? `${dateLabel(points[0].date)} – ${dateLabel(points[points.length - 1].date)}`
      : range === "7d"
        ? "Past 7 days"
        : range === "30d"
          ? "Past month"
          : "All history";

  return (
    <aside className="home-weekly-report" aria-label="Progress summary">
      <div className="home-weekly-report-head">
        <div>
          <p className="home-weekly-kicker">Progress · live</p>
          <h4>{rangeLabel}</h4>
        </div>
        <div className="range-tabs" role="tablist" aria-label="Home summary range">
          {RANGE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={range === tab.id}
              className={range === tab.id ? "range-tab active" : "range-tab"}
              onClick={() => setRange(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <HomeSummaryCharts points={points} categoryLabels={categoryLabels} />

      <p className="home-weekly-tasks">
        {filtered.length === 0
          ? EMPTY_COPY[range]
          : filtered.length === 1
            ? "1 task finished."
            : `${filtered.length} tasks finished.`}
      </p>

      {groups.length > 0 ? (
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
                {group.tasks.map((task) => (
                  <li key={task.id}>{plainTextFromHtml(task.title) || task.title}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : null}

      {range === "7d" ? (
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
              {gratitudePreviews.map((g) => (
                <li key={`${g.entry_date}-${g.gratitude_severity}-${g.preview.slice(0, 24)}`}>
                  <span className={severityClass(g.gratitude_severity)}>{g.gratitude_severity}</span>
                  <span>{g.preview}</span>
                </li>
              ))}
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
