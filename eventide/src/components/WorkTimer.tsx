"use client";

import { useCallback, useEffect, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import {
  formatDuration,
  formatHoursCompact,
  liveTotalMs,
  workTimeBand,
  type WorkTimeJournalEntry,
  type WorkTimerSnapshot,
} from "@/lib/work-time";

type Props = {
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
};

function dateLabel(value: string) {
  const iso = String(value).slice(0, 10);
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-SG", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function WorkTimer({ busy, onBusy, onError, onToast }: Props) {
  const [timer, setTimer] = useState<WorkTimerSnapshot | null>(null);
  const [history, setHistory] = useState<WorkTimeJournalEntry[]>([]);
  const [tick, setTick] = useState(0);

  const applyPayload = useCallback((json: { timer: WorkTimerSnapshot; history: WorkTimeJournalEntry[] }) => {
    setTimer(json.timer);
    setHistory(json.history ?? []);
  }, []);

  const refresh = useCallback(async () => {
    const res = await fetch("/api/work-time", { cache: "no-store" });
    if (res.status === 401) {
      onError("Sign in through Cursor to use the work timer.");
      return;
    }
    if (!res.ok) {
      onError("Could not load work timer.");
      return;
    }
    applyPayload(await res.json());
  }, [applyPayload, onError]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (timer?.status !== "running") return;
    const id = window.setInterval(() => setTick((n) => n + 1), 1000);
    return () => window.clearInterval(id);
  }, [timer?.status]);

  async function act(action: "start" | "resume" | "pause" | "stop") {
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/work-time", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Timer action failed.");
        return;
      }
      applyPayload(json);
      onToast(json.message || "Updated.");
    } finally {
      onBusy(false);
    }
  }

  const displayMs = timer
    ? liveTotalMs({
        accruedMs: timer.accruedMs,
        status: timer.status,
        segmentStartedAt: timer.segmentStartedAt,
      })
    : 0;
  // tick forces re-render while running
  void tick;
  const band = workTimeBand(displayMs);
  const status = timer?.status ?? "stopped";

  return (
    <section className="section" id="work-timer">
      <h3>Work timer</h3>
      <p className="section-lede">
        Track time at work with pause and resume. Daily totals stay in the journal — green within 4
        hours, yellow past 4, red past 6.
      </p>

      <div className={`work-timer-panel work-band-${band}`}>
        <div className="work-timer-main">
          <p className="work-timer-label">Today · SGT</p>
          <p className="work-timer-clock" aria-live="polite">
            {formatDuration(displayMs)}
          </p>
          <p className="work-timer-meta">
            <span className={`work-band-pill work-band-${band}`}>{band}</span>
            <span>{formatHoursCompact(displayMs)}</span>
            <span className="work-timer-status">{status}</span>
          </p>
        </div>
        <div className="cta-row work-timer-actions">
          {status === "running" ? (
            <button type="button" className="btn-secondary" disabled={busy} onClick={() => void act("pause")}>
              Pause
            </button>
          ) : (
            <button
              type="button"
              className="btn-primary"
              disabled={busy}
              onClick={() => void act(status === "paused" ? "resume" : "start")}
            >
              {status === "paused" ? "Resume" : "Start"}
            </button>
          )}
          <button
            type="button"
            className="btn-ghost"
            disabled={busy || (status === "stopped" && displayMs === 0)}
            onClick={() => void act("stop")}
          >
            Stop
          </button>
        </div>
      </div>

      <h4 className="work-journal-heading">Work time journal</h4>
      <p className="section-lede">Every SGT day keeps the total time you spent at work.</p>
      {history.length === 0 ? (
        <p className="empty">No work time recorded yet — start the timer to stamp today.</p>
      ) : (
        <ul className="work-history">
          {history.map((row) => (
            <li key={row.id} className={`work-history-row work-band-${row.band}`}>
              <div className="work-history-main">
                <time dateTime={row.work_date}>{dateLabel(row.work_date)}</time>
                <span className={`work-band-pill work-band-${row.band}`}>{row.band}</span>
              </div>
              <strong className="work-history-value">{formatDuration(row.total_ms)}</strong>
              <p className="task-meta">
                {formatHoursCompact(row.total_ms)} · updated {formatSgtTimestamp(row.updated_at)} SGT
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
