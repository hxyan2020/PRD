import { sgtDateString } from "./time";
import {
  addTimeToTimer,
  applyTimerAction,
  emptyWorkTimer,
  rollTimerToDate,
  subtractTimeFromTimer,
  withLiveTotals,
  type WorkTimeJournalEntry,
  type WorkTimerAction,
  type WorkTimerSnapshot,
} from "./work-time";

const STORAGE_KEY = "duskline.work-timer.v1";
const LEGACY_STORAGE_KEY = "eventide.work-timer.v1";

export type WorkTimerLocalCache = {
  timer: WorkTimerSnapshot;
  history: WorkTimeJournalEntry[];
  pendingSync: boolean;
  updatedAt: string;
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readWorkTimerCache(): WorkTimerLocalCache | null {
  if (!canUseStorage()) return null;
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkTimerLocalCache;
    if (!parsed?.timer?.workDate) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeWorkTimerCache(cache: WorkTimerLocalCache) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cache));
    window.localStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Quota / private mode — keep in-memory only.
  }
}

export function clearWorkTimerPendingFlag() {
  const cache = readWorkTimerCache();
  if (!cache) return;
  writeWorkTimerCache({ ...cache, pendingSync: false, updatedAt: new Date().toISOString() });
}

/** Restore a cache entry, rolling to today's SGT date if needed. */
export function hydrateWorkTimerCache(now = new Date()): WorkTimerLocalCache | null {
  const cache = readWorkTimerCache();
  if (!cache) return null;
  const today = sgtDateString(now);
  const { timer, closedDay } = rollTimerToDate(cache.timer, today, now);
  let history = cache.history ?? [];
  if (closedDay && closedDay.totalMs > 0) {
    const existing = history.find((row) => String(row.work_date).slice(0, 10) === closedDay.workDate);
    if (!existing) {
      history = [
        {
          id: `local-${closedDay.workDate}`,
          owner_key: "local",
          work_date: closedDay.workDate,
          total_ms: closedDay.totalMs,
          band: withLiveTotals({
            ...emptyWorkTimer(closedDay.workDate),
            accruedMs: closedDay.totalMs,
            totalMs: closedDay.totalMs,
          }).band,
          created_at: now.toISOString(),
          updated_at: now.toISOString(),
        },
        ...history,
      ];
    }
  }
  const next: WorkTimerLocalCache = {
    timer: withLiveTotals(timer, now),
    history,
    pendingSync: cache.pendingSync || Boolean(closedDay),
    updatedAt: now.toISOString(),
  };
  writeWorkTimerCache(next);
  return next;
}

export function persistWorkTimerState(input: {
  timer: WorkTimerSnapshot;
  history?: WorkTimeJournalEntry[];
  pendingSync?: boolean;
  now?: Date;
}) {
  const now = input.now ?? new Date();
  const prev = readWorkTimerCache();
  const next: WorkTimerLocalCache = {
    timer: withLiveTotals(input.timer, now),
    history: input.history ?? prev?.history ?? [],
    pendingSync: input.pendingSync ?? prev?.pendingSync ?? false,
    updatedAt: now.toISOString(),
  };
  writeWorkTimerCache(next);
  return next;
}

export function applyLocalTimerAction(
  timer: WorkTimerSnapshot,
  action: WorkTimerAction,
  now = new Date(),
): WorkTimerSnapshot {
  return applyTimerAction(timer, action, sgtDateString(now), now);
}

export function applyLocalAddTime(
  timer: WorkTimerSnapshot,
  addMs: number,
  now = new Date(),
): WorkTimerSnapshot {
  return addTimeToTimer(timer, addMs, sgtDateString(now), now);
}

export function applyLocalSubtractTime(
  timer: WorkTimerSnapshot,
  subtractMs: number,
  now = new Date(),
): WorkTimerSnapshot {
  return subtractTimeFromTimer(timer, subtractMs, sgtDateString(now), now);
}

export function isBrowserOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}
