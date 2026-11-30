"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { formatSgtTimestamp } from "@/lib/format";
import { sgtDateString } from "@/lib/time";
import {
  applyLocalTimerAction,
  clearWorkTimerPendingFlag,
  hydrateWorkTimerCache,
  isBrowserOffline,
  persistWorkTimerState,
  readWorkTimerCache,
} from "@/lib/work-time-local";
import {
  formatDuration,
  formatHoursCompact,
  liveTotalMs,
  withLiveTotals,
  workTimeBand,
  type WorkTimeJournalEntry,
  type WorkTimerAction,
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
  const [offline, setOffline] = useState(false);
  const [pendingSync, setPendingSync] = useState(false);
  const timerRef = useRef<WorkTimerSnapshot | null>(null);

  useEffect(() => {
    timerRef.current = timer;
  }, [timer]);

  const applyPayload = useCallback(
    (
      json: { timer: WorkTimerSnapshot; history: WorkTimeJournalEntry[] },
      opts?: { pendingSync?: boolean },
    ) => {
      const next = withLiveTotals(json.timer);
      setTimer(next);
      setHistory(json.history ?? []);
      const pending = opts?.pendingSync ?? false;
      setPendingSync(pending);
      persistWorkTimerState({
        timer: next,
        history: json.history ?? [],
        pendingSync: pending,
      });
    },
    [],
  );

  const pushLocalToServer = useCallback(
    async (snapshot: WorkTimerSnapshot) => {
      const res = await fetch("/api/work-time", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "push",
          timer: {
            workDate: snapshot.workDate,
            status: snapshot.status,
            accruedMs: snapshot.accruedMs,
            segmentStartedAt: snapshot.segmentStartedAt,
          },
        }),
      });
      if (!res.ok) throw new Error("push failed");
      const json = await res.json();
      applyPayload(json, { pendingSync: false });
      clearWorkTimerPendingFlag();
      return json as { timer: WorkTimerSnapshot; history: WorkTimeJournalEntry[]; message?: string };
    },
    [applyPayload],
  );

  const refresh = useCallback(async () => {
    const cached = hydrateWorkTimerCache();
    if (cached) {
      setTimer(cached.timer);
      setHistory(cached.history);
      setPendingSync(cached.pendingSync);
    }

    if (isBrowserOffline()) {
      setOffline(true);
      if (!cached) onError("Offline — start the timer; it will keep running on this device.");
      return;
    }

    try {
      if (cached?.pendingSync) {
        await pushLocalToServer(cached.timer);
        setOffline(false);
        onError(null);
        return;
      }
      const res = await fetch("/api/work-time", { cache: "no-store" });
      if (res.status === 401) {
        onError("Sign in through Cursor to use the work timer.");
        return;
      }
      if (!res.ok) throw new Error("load failed");
      const json = await res.json();
      // If local is running ahead of server (e.g. page reloaded mid-offline), keep local lead.
      const local = readWorkTimerCache()?.timer;
      if (
        local &&
        local.status === "running" &&
        liveTotalMs(local) > liveTotalMs(json.timer) + 1500
      ) {
        await pushLocalToServer(local);
      } else {
        applyPayload(json, { pendingSync: false });
      }
      setOffline(false);
      onError(null);
    } catch {
      setOffline(true);
      if (cached) {
        onError(null);
      } else {
        onError("Could not reach the server — timer will still run on this device.");
      }
    }
  }, [applyPayload, onError, pushLocalToServer]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const onOnline = () => {
      setOffline(false);
      void refresh();
    };
    const onOffline = () => setOffline(true);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    setOffline(isBrowserOffline());
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [refresh]);

  useEffect(() => {
    if (timer?.status !== "running") return;
    const id = window.setInterval(() => {
      setTick((n) => n + 1);
      const current = timerRef.current;
      if (!current || current.status !== "running") return;
      // Persist wall-clock state so the timer survives reloads without network.
      // Only mark pending when offline; online ticks keep the last sync flag.
      const offlineNow = isBrowserOffline();
      persistWorkTimerState({
        timer: withLiveTotals(current),
        pendingSync: offlineNow ? true : undefined,
      });
      if (offlineNow) setPendingSync(true);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer?.status]);

  async function act(action: WorkTimerAction) {
    onBusy(true);
    onError(null);
    const base =
      timer ??
      hydrateWorkTimerCache()?.timer ??
      withLiveTotals({
        workDate: sgtDateString(),
        status: "stopped",
        accruedMs: 0,
        segmentStartedAt: null,
        totalMs: 0,
        band: "green",
      });
    const localNext = applyLocalTimerAction(base, action);
    applyPayload({ timer: localNext, history }, { pendingSync: true });

    if (isBrowserOffline()) {
      setOffline(true);
      onToast(
        action === "pause"
          ? "Paused offline — will sync when you’re back online."
          : action === "stop"
            ? "Stopped offline — will sync when you’re back online."
            : "Running offline — time keeps accruing on this device.",
      );
      onBusy(false);
      return;
    }

    try {
      const res = await fetch("/api/work-time", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) {
        // Keep local state; mark pending so we push later.
        setPendingSync(true);
        onError(json.error || "Timer action failed — kept local time.");
        return;
      }
      applyPayload(json, { pendingSync: false });
      onToast(json.message || "Updated.");
      setOffline(false);
    } catch {
      setOffline(true);
      setPendingSync(true);
      onToast("Saved on this device — will sync when online.");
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
            {offline || pendingSync ? (
              <span className="work-timer-offline" title="Timer keeps running on this device">
                {offline ? "offline · still timing" : "sync pending"}
              </span>
            ) : null}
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
