"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import {
  groupFinishedByDate,
  groupOpenTasksByDueDate,
} from "@/lib/home-tasks";
import { dayMarkForDate } from "@/lib/sg-calendar";
import type { ScoreJournalEntry } from "@/lib/score-history";
import { sgtDateString } from "@/lib/time";
import type { Task } from "@/lib/types";
import {
  formatDuration,
  formatHoursCompact,
  type WorkTimeJournalEntry,
} from "@/lib/work-time";
import { dateLabel, DayMarkBadge, severityClass } from "./duskline-ui";
import { RichText } from "./RichText";

type Props = {
  scoreHistory: ScoreJournalEntry[];
  openTasks?: Task[];
  finishedTasks?: Task[];
  /** Hide the outer section heading when embedded on Home. */
  embedded?: boolean;
};

type DayBundle = {
  date: string;
  score: ScoreJournalEntry | null;
  work: WorkTimeJournalEntry | null;
  openTasks: Task[];
  finishedTasks: Task[];
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function parseYm(iso: string): { y: number; m: number } {
  const [y, m] = iso.slice(0, 10).split("-").map(Number);
  return { y, m };
}

function monthLabel(y: number, m: number) {
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-SG", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function shiftMonth(y: number, m: number, delta: number): { y: number; m: number } {
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 };
}

function daysInMonth(y: number, m: number) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** Monday-first calendar cells for a month (null = empty pad). */
function monthCells(y: number, m: number): (string | null)[] {
  const first = new Date(Date.UTC(y, m - 1, 1));
  const pad = (first.getUTCDay() + 6) % 7;
  const count = daysInMonth(y, m);
  const cells: (string | null)[] = Array.from({ length: pad }, () => null);
  for (let d = 1; d <= count; d++) {
    cells.push(`${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function mergeDays(
  scores: ScoreJournalEntry[],
  works: WorkTimeJournalEntry[],
  openByDue: Map<string, Task[]>,
  finishedByDate: Map<string, Task[]>,
): Map<string, DayBundle> {
  const dates = new Set<string>([
    ...scores.map((s) => String(s.score_date).slice(0, 10)),
    ...works.map((w) => String(w.work_date).slice(0, 10)),
    ...openByDue.keys(),
    ...finishedByDate.keys(),
  ]);
  const map = new Map<string, DayBundle>();
  for (const date of dates) {
    map.set(date, {
      date,
      score: null,
      work: null,
      openTasks: openByDue.get(date) ?? [],
      finishedTasks: finishedByDate.get(date) ?? [],
    });
  }
  for (const score of scores) {
    const date = String(score.score_date).slice(0, 10);
    const prev = map.get(date)!;
    map.set(date, { ...prev, score });
  }
  for (const work of works) {
    const date = String(work.work_date).slice(0, 10);
    const prev = map.get(date)!;
    map.set(date, { ...prev, work });
  }
  return map;
}

function TaskMiniList({
  tasks,
  empty,
  mode,
}: {
  tasks: Task[];
  empty: string;
  mode: "open" | "done";
}) {
  if (tasks.length === 0) {
    return <p className="empty quiet">{empty}</p>;
  }
  return (
    <ul className="day-detail-tasks">
      {tasks.map((task) => {
        // Open tasks → Start at that row; finished → Finished history at that row.
        const href =
          mode === "open" ? `/start#task-${task.id}` : `/finished#task-${task.id}`;
        return (
          <li key={task.id} className={task.must_do ? "must-do" : undefined}>
            <Link href={href} scroll={false} className="day-detail-task-link">
              <span className="day-detail-task-badges">
                <span
                  className={
                    task.must_do
                      ? severityClass(task.severity, true)
                      : severityClass(task.severity)
                  }
                >
                  {task.must_do ? "Must" : task.severity}
                </span>
                {task.before_work && !task.must_do ? (
                  <span className="sev before">Before</span>
                ) : null}
              </span>
              <span className="day-detail-task-body">
                <RichText html={task.title} className="day-detail-task-title" as="div" imageRow />
                {mode === "done" && task.finished_at ? (
                  <span className="task-meta">
                    Finished {formatSgtTimestamp(task.finished_at)} SGT
                  </span>
                ) : task.created_at ? (
                  <span className="task-meta">
                    Created {formatSgtTimestamp(task.created_at)} SGT
                  </span>
                ) : null}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function DayJournal({
  scoreHistory,
  openTasks = [],
  finishedTasks = [],
  embedded = false,
}: Props) {
  const today = sgtDateString();
  const initial = parseYm(today);
  const [month, setMonth] = useState(initial);
  const [selected, setSelected] = useState(today);
  const [workHistory, setWorkHistory] = useState<WorkTimeJournalEntry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refreshWork = useCallback(async () => {
    const res = await fetch("/api/work-time", { cache: "no-store" });
    if (res.status === 401) {
      setLoadError("Sign in to load work time.");
      return;
    }
    if (!res.ok) {
      setLoadError("Could not load work time journal.");
      return;
    }
    const json = await res.json();
    setWorkHistory(json.history ?? []);
    setLoadError(null);
  }, []);

  useEffect(() => {
    void refreshWork();
  }, [refreshWork]);

  const openByDue = useMemo(() => groupOpenTasksByDueDate(openTasks), [openTasks]);
  const finishedByDate = useMemo(
    () => groupFinishedByDate(finishedTasks),
    [finishedTasks],
  );

  const byDate = useMemo(
    () => mergeDays(scoreHistory, workHistory, openByDue, finishedByDate),
    [scoreHistory, workHistory, openByDue, finishedByDate],
  );

  const cells = useMemo(() => monthCells(month.y, month.m), [month]);
  const selectedBundle = byDate.get(selected) ?? {
    date: selected,
    score: null,
    work: null,
    openTasks: openByDue.get(selected) ?? [],
    finishedTasks: finishedByDate.get(selected) ?? [],
  };
  const selectedMark = dayMarkForDate(selected);

  const recent = useMemo(() => {
    return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
  }, [byDate]);

  return (
    <section className={`section day-journal${embedded ? " embedded" : ""}`} id="day-journal">
      {/* Home embeds the calendar without a page title — never show “Day journal” there. */}
      {embedded ? null : <h3 className="page-title">Day journal</h3>}
      {loadError ? <p className="empty">{loadError}</p> : null}

      <div className="day-journal-board">
        <div className="day-cal">
          <div className="day-cal-toolbar">
            <button
              type="button"
              className="btn-ghost day-cal-nav"
              aria-label="Previous month"
              onClick={() => setMonth((m) => shiftMonth(m.y, m.m, -1))}
            >
              ‹
            </button>
            <h4 className="day-cal-month">{monthLabel(month.y, month.m)}</h4>
            <button
              type="button"
              className="btn-ghost day-cal-nav"
              aria-label="Next month"
              onClick={() => setMonth((m) => shiftMonth(m.y, m.m, 1))}
            >
              ›
            </button>
          </div>

          <div className="day-cal-weekdays" aria-hidden="true">
            {WEEKDAYS.map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          <div className="day-cal-grid" role="grid" aria-label="Calendar">
            {cells.map((date, idx) => {
              if (!date) {
                return <div key={`pad-${idx}`} className="day-cal-cell empty" />;
              }
              const bundle = byDate.get(date);
              const isSelected = date === selected;
              const isToday = date === today;
              const scoreBand = bundle?.score?.band;
              const workBand = bundle?.work?.band;
              const taskCount =
                (bundle?.openTasks.length ?? 0) + (bundle?.finishedTasks.length ?? 0);
              const hasData = Boolean(bundle?.score || bundle?.work || taskCount > 0);
              return (
                <button
                  key={date}
                  type="button"
                  role="gridcell"
                  className={[
                    "day-cal-cell",
                    isSelected ? "selected" : "",
                    isToday ? "today" : "",
                    hasData ? "has-data" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-label={`${dateLabel(date)}${bundle?.score ? `, score ${bundle.score.score}` : ""}${bundle?.work ? `, work ${formatHoursCompact(bundle.work.total_ms)}` : ""}${taskCount ? `, ${taskCount} task${taskCount === 1 ? "" : "s"}` : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelected(date)}
                >
                  <span className="day-cal-num">{Number(date.slice(8, 10))}</span>
                  <span className="day-cal-dots" aria-hidden="true">
                    {scoreBand ? <span className={`day-cal-dot score band-${scoreBand}`} /> : null}
                    {workBand ? <span className={`day-cal-dot work work-band-${workBand}`} /> : null}
                    {taskCount > 0 ? <span className="day-cal-dot tasks" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="day-cal-legend" aria-hidden="true">
            <span>
              <span className="day-cal-dot score band-green" /> Score
            </span>
            <span>
              <span className="day-cal-dot work work-band-green" /> Work
            </span>
            <span>
              <span className="day-cal-dot tasks" /> Tasks
            </span>
          </p>
        </div>

        <div className="day-detail" aria-live="polite">
          <div className="day-detail-head">
            <h4>{dateLabel(selected)}</h4>
            {selectedMark ? <DayMarkBadge mark={selectedMark} compact /> : null}
            {selected === today ? <span className="day-detail-today">Today</span> : null}
          </div>

          <div className="day-detail-grid">
            <Link
              href="/settings#settings-weights"
              scroll={false}
              className={`day-detail-card day-detail-card-link score ${selectedBundle.score ? `band-${selectedBundle.score.band}` : "empty"}`}
              aria-label="Open Settings scores and gratitude duration"
            >
              <p className="day-detail-label">
                Score <span className="day-detail-open-hint" aria-hidden="true">Open</span>
              </p>
              {selectedBundle.score ? (
                <>
                  <p className="day-detail-value">{selectedBundle.score.score}</p>
                  <p className="day-detail-meta">
                    <span className={`score-history-band band-${selectedBundle.score.band}`}>
                      {selectedBundle.score.band}
                    </span>
                    {selectedBundle.score.completed_count} done · {selectedBundle.score.open_count}{" "}
                    open · {selectedBundle.score.earned}/{selectedBundle.score.possible} pts
                  </p>
                  <p className="task-meta">
                    Updated {formatSgtTimestamp(selectedBundle.score.updated_at)} SGT
                  </p>
                </>
              ) : (
                <p className="empty quiet">No score stamped for this day.</p>
              )}
            </Link>

            <Link
              href="/work-time"
              className={`day-detail-card day-detail-card-link work ${selectedBundle.work ? `work-band-${selectedBundle.work.band}` : "empty"}`}
              aria-label="Open Work time"
            >
              <p className="day-detail-label">
                Work time <span className="day-detail-open-hint" aria-hidden="true">Open</span>
              </p>
              {selectedBundle.work ? (
                <>
                  <p className="day-detail-value">
                    {formatDuration(selectedBundle.work.total_ms)}
                  </p>
                  <p className="day-detail-meta">
                    <span className={`work-band-pill work-band-${selectedBundle.work.band}`}>
                      {selectedBundle.work.band}
                    </span>
                    {formatHoursCompact(selectedBundle.work.total_ms)}
                  </p>
                  <p className="task-meta">
                    Updated {formatSgtTimestamp(selectedBundle.work.updated_at)} SGT
                  </p>
                </>
              ) : (
                <p className="empty quiet">No work time recorded for this day.</p>
              )}
            </Link>
          </div>

          <article className="day-detail-card tasks">
            <p className="day-detail-label">Tasks due</p>
            <TaskMiniList
              tasks={selectedBundle.openTasks}
              empty="No open tasks due this day."
              mode="open"
            />
            {selectedBundle.finishedTasks.length > 0 ? (
              <>
                <p className="day-detail-label sub">Finished this day</p>
                <TaskMiniList
                  tasks={selectedBundle.finishedTasks}
                  empty=""
                  mode="done"
                />
              </>
            ) : null}
          </article>
        </div>
      </div>

      <h4 className="day-journal-list-heading">Recent days</h4>
      {recent.length === 0 ? (
        <p className="empty">
          Nothing logged yet — complete a task or run the work timer to stamp a day.
        </p>
      ) : (
        <ul className="day-journal-list">
          {recent.map((row) => {
            const mark = dayMarkForDate(row.date);
            const taskCount = row.openTasks.length + row.finishedTasks.length;
            return (
              <li key={row.date}>
                <button
                  type="button"
                  className={`day-journal-row ${row.date === selected ? "selected" : ""}`}
                  onClick={() => {
                    setSelected(row.date);
                    const ym = parseYm(row.date);
                    setMonth(ym);
                  }}
                >
                  <div className="day-journal-row-main">
                    <time dateTime={row.date}>{dateLabel(row.date)}</time>
                    {mark ? <DayMarkBadge mark={mark} compact /> : null}
                  </div>
                  <div className="day-journal-row-stats">
                    {row.score ? (
                      <span className={`day-stat score band-${row.score.band}`}>
                        Score {row.score.score}
                      </span>
                    ) : (
                      <span className="day-stat muted">No score</span>
                    )}
                    {row.work ? (
                      <span className={`day-stat work work-band-${row.work.band}`}>
                        {formatHoursCompact(row.work.total_ms)}
                      </span>
                    ) : (
                      <span className="day-stat muted">No work</span>
                    )}
                    {taskCount > 0 ? (
                      <span className="day-stat tasks">
                        {taskCount} task{taskCount === 1 ? "" : "s"}
                      </span>
                    ) : (
                      <span className="day-stat muted">No tasks</span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
