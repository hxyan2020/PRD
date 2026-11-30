"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import { dayMarkForDate } from "@/lib/sg-calendar";
import type { ScoreJournalEntry } from "@/lib/score-history";
import { sgtDateString } from "@/lib/time";
import {
  formatDuration,
  formatHoursCompact,
  type WorkTimeJournalEntry,
} from "@/lib/work-time";
import { dateLabel, DayMarkBadge } from "./eventide-ui";

type Props = {
  scoreHistory: ScoreJournalEntry[];
};

type DayBundle = {
  date: string;
  score: ScoreJournalEntry | null;
  work: WorkTimeJournalEntry | null;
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
  // JS: 0=Sun … 6=Sat → Mon-first index 0..6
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
): Map<string, DayBundle> {
  const map = new Map<string, DayBundle>();
  for (const score of scores) {
    const date = String(score.score_date).slice(0, 10);
    map.set(date, { date, score, work: map.get(date)?.work ?? null });
  }
  for (const work of works) {
    const date = String(work.work_date).slice(0, 10);
    const prev = map.get(date);
    map.set(date, { date, score: prev?.score ?? null, work });
  }
  return map;
}

export function DayJournal({ scoreHistory }: Props) {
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

  const byDate = useMemo(
    () => mergeDays(scoreHistory, workHistory),
    [scoreHistory, workHistory],
  );

  const cells = useMemo(() => monthCells(month.y, month.m), [month]);
  const selectedBundle = byDate.get(selected) ?? { date: selected, score: null, work: null };
  const selectedMark = dayMarkForDate(selected);

  const recent = useMemo(() => {
    return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
  }, [byDate]);

  return (
    <section className="section day-journal" id="day-journal">
      <h3>Day journal</h3>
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

          <div className="day-cal-grid" role="grid" aria-label="Day journal calendar">
            {cells.map((date, idx) => {
              if (!date) {
                return <div key={`pad-${idx}`} className="day-cal-cell empty" />;
              }
              const bundle = byDate.get(date);
              const isSelected = date === selected;
              const isToday = date === today;
              const scoreBand = bundle?.score?.band;
              const workBand = bundle?.work?.band;
              return (
                <button
                  key={date}
                  type="button"
                  role="gridcell"
                  className={[
                    "day-cal-cell",
                    isSelected ? "selected" : "",
                    isToday ? "today" : "",
                    bundle ? "has-data" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-label={`${dateLabel(date)}${bundle?.score ? `, score ${bundle.score.score}` : ""}${bundle?.work ? `, work ${formatHoursCompact(bundle.work.total_ms)}` : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelected(date)}
                >
                  <span className="day-cal-num">{Number(date.slice(8, 10))}</span>
                  <span className="day-cal-dots" aria-hidden="true">
                    {scoreBand ? <span className={`day-cal-dot score band-${scoreBand}`} /> : null}
                    {workBand ? <span className={`day-cal-dot work work-band-${workBand}`} /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="day-detail" aria-live="polite">
          <div className="day-detail-head">
            <h4>{dateLabel(selected)}</h4>
            {selectedMark ? <DayMarkBadge mark={selectedMark} compact /> : null}
            {selected === today ? <span className="day-detail-today">Today</span> : null}
          </div>

          <div className="day-detail-grid">
            <article
              className={`day-detail-card score ${selectedBundle.score ? `band-${selectedBundle.score.band}` : "empty"}`}
            >
              <p className="day-detail-label">Score</p>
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
            </article>

            <article
              className={`day-detail-card work ${selectedBundle.work ? `work-band-${selectedBundle.work.band}` : "empty"}`}
            >
              <p className="day-detail-label">Work time</p>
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
            </article>
          </div>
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
