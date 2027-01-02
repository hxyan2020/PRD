import { applyPostpone } from "./escalation";
import {
  filterActiveGratitudes,
  filterCoolingGratitudes,
  filterExpiredGratitudes,
  listAllGratitudes,
} from "./gratitude";
import { parseRecurrence } from "./recurrence";
import { computeDailyScore } from "./score";
import { DEFAULT_OWNER_SETTINGS, type OwnerSettings } from "./settings";
import { sgtDateString } from "./time";
import type { GratitudeSeverity, JournalEntry, Severity, Task } from "./types";

const CACHE_KEY = "duskline.journal-offline.v1";
const QUEUE_KEY = "duskline.journal-queue.v1";

export type OfflineMe = Record<string, unknown> & { todaySgt?: string };

export type OfflineDashboard = {
  today: string;
  todayEntry: JournalEntry | null;
  entries: JournalEntry[];
  tasks: Task[];
  backlog: Task[];
  finished: Task[];
  activeGratitudes: JournalEntry[];
  coolingGratitudes?: JournalEntry[];
  expiredGratitudes?: JournalEntry[];
  allGratitudes?: JournalEntry[];
  categories: unknown[];
  settings?: OwnerSettings;
  dailyScore?: unknown;
  scoreHistory?: unknown[];
  attachmentsByJournalId?: Record<string, unknown[]>;
  attachmentsByTaskId?: Record<string, unknown[]>;
};

export type JournalCache = {
  me: OfflineMe;
  data: OfflineDashboard;
  savedAt: string;
};

export type QueuedMutation = {
  id: string;
  path: string;
  method: string;
  body: Record<string, unknown>;
  createdAt: string;
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function isBrowserOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export function readJournalCache(): JournalCache | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as JournalCache;
    if (!parsed?.data?.today || !parsed.me) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeJournalCache(me: OfflineMe, data: OfflineDashboard) {
  if (!canUseStorage()) return;
  try {
    const cache: JournalCache = { me, data, savedAt: new Date().toISOString() };
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Quota / private mode.
  }
}

export function readMutationQueue(): QueuedMutation[] {
  if (!canUseStorage()) return [];
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as QueuedMutation[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMutationQueue(queue: QueuedMutation[]) {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
  } catch {
    // Quota / private mode.
  }
}

export function enqueueMutation(input: {
  path: string;
  method: string;
  body: Record<string, unknown>;
}): QueuedMutation {
  const item: QueuedMutation = {
    id: crypto.randomUUID(),
    path: input.path,
    method: input.method.toUpperCase(),
    body: input.body,
    createdAt: new Date().toISOString(),
  };
  writeMutationQueue([...readMutationQueue(), item]);
  return item;
}

function replaceIdInQueue(fromId: string, toId: string) {
  if (!fromId || !toId || fromId === toId) return;
  const next = readMutationQueue().map((item) => {
    const body = { ...item.body };
    if (body.id === fromId) body.id = toId;
    return { ...item, body };
  });
  writeMutationQueue(next);
}

function allTasks(data: OfflineDashboard): Task[] {
  const map = new Map<string, Task>();
  for (const task of [...data.tasks, ...data.backlog, ...data.finished]) {
    map.set(task.id, task);
  }
  return [...map.values()];
}

function splitTasks(tasks: Task[]): Pick<OfflineDashboard, "tasks" | "backlog" | "finished"> {
  const open = tasks.filter((t) => t.status === "open");
  return {
    tasks: open,
    backlog: open.filter((t) => t.is_backlog && !t.must_do),
    finished: tasks
      .filter((t) => t.status === "done")
      .sort((a, b) => String(b.finished_at ?? "").localeCompare(String(a.finished_at ?? ""))),
  };
}

function rebuildGratitudes(
  data: OfflineDashboard,
  entries: JournalEntry[],
  today: string,
): OfflineDashboard {
  const days = data.settings?.gratitudeMorningDays ?? DEFAULT_OWNER_SETTINGS.gratitudeMorningDays;
  return {
    ...data,
    entries,
    activeGratitudes: filterActiveGratitudes(
      entries.filter((e) => e.entry_date < today),
      today,
      days,
    ),
    coolingGratitudes: filterCoolingGratitudes(entries, today, days),
    expiredGratitudes: filterExpiredGratitudes(entries, today, days),
    allGratitudes: listAllGratitudes(entries, today, days),
  };
}

function stampTask(partial: Partial<Task> & Pick<Task, "id" | "title">): Task {
  const now = new Date().toISOString();
  return {
    owner_key: "local",
    kind: "work_learn",
    severity: "P2",
    due_date: sgtDateString(),
    due_time: null,
    postpone_count: 0,
    must_do: false,
    is_backlog: false,
    before_work: false,
    status: "open",
    journal_entry_id: null,
    recurrence: "none",
    repeat_date: null,
    series_id: null,
    created_at: now,
    finished_at: null,
    updated_at: now,
    ...partial,
  };
}

export function applyMutationToDashboard(
  data: OfflineDashboard,
  mutation: Pick<QueuedMutation, "path" | "method" | "body">,
  today = data.today || sgtDateString(),
): OfflineDashboard {
  const method = mutation.method.toUpperCase();
  const body = mutation.body ?? {};
  let next: OfflineDashboard = { ...data, today };

  if (mutation.path === "/api/tasks") {
    const tasks = allTasks(next);
    if (method === "DELETE" && typeof body.id === "string") {
      return { ...next, ...splitTasks(tasks.filter((t) => t.id !== body.id)) };
    }
    if (method === "POST") {
      const id = typeof body.clientId === "string" ? body.clientId : crypto.randomUUID();
      const isBacklog = body.action === "create_backlog" || Boolean(body.isBacklog);
      const created = stampTask({
        id,
        title: String(body.title ?? ""),
        kind: String(body.category ?? "work_learn"),
        severity: (body.severity as Severity) ?? (isBacklog ? "P2" : "P1"),
        due_date:
          typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)
            ? body.dueDate
            : isBacklog
              ? null
              : today,
        due_time: typeof body.dueTime === "string" ? body.dueTime : null,
        is_backlog: isBacklog,
        must_do: !isBacklog && Boolean(body.mustDo),
        before_work: !isBacklog && Boolean(body.beforeWork),
        recurrence: parseRecurrence(body.recurrence),
        repeat_date: typeof body.repeatDate === "string" ? body.repeatDate : null,
      });
      return { ...next, ...splitTasks([created, ...tasks]) };
    }
    if (method === "PATCH" && typeof body.id === "string") {
      const updated = tasks.map((task) => {
        if (task.id !== body.id) return task;
        const action = String(body.action ?? "");
        const now = new Date().toISOString();
        if (action === "complete") {
          return { ...task, status: "done" as const, finished_at: task.finished_at ?? now, updated_at: now };
        }
        if (action === "reopen") {
          return { ...task, status: "open" as const, finished_at: null, updated_at: now };
        }
        if (action === "toggle_before_work") {
          return { ...task, before_work: !task.before_work, updated_at: now };
        }
        if (action === "postpone") {
          const result = applyPostpone({ ...task, today });
          if (!result.ok) return task;
          return {
            ...task,
            severity: result.task.severity,
            due_date: result.task.due_date,
            postpone_count: result.task.postpone_count,
            must_do: result.task.must_do,
            is_backlog: false,
            updated_at: now,
          };
        }
        if (action === "update") {
          return {
            ...task,
            title: body.title !== undefined ? String(body.title) : task.title,
            kind: body.category !== undefined ? String(body.category) : task.kind,
            severity: (body.severity as Severity) ?? task.severity,
            due_date:
              body.dueDate === undefined
                ? task.due_date
                : typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)
                  ? body.dueDate
                  : null,
            due_time: body.dueTime !== undefined ? (body.dueTime as string | null) : task.due_time,
            is_backlog: body.isBacklog !== undefined ? Boolean(body.isBacklog) : task.is_backlog,
            before_work: body.beforeWork !== undefined ? Boolean(body.beforeWork) : task.before_work,
            recurrence: body.recurrence !== undefined ? parseRecurrence(body.recurrence) : task.recurrence,
            repeat_date:
              body.repeatDate === null
                ? null
                : typeof body.repeatDate === "string"
                  ? body.repeatDate
                  : task.repeat_date,
            updated_at: now,
          };
        }
        return task;
      });
      next = { ...next, ...splitTasks(updated) };
    }
  }

  if (mutation.path === "/api/gratitude") {
    let entries = [...next.entries];
    if (method === "DELETE" && typeof body.id === "string") {
      entries = entries.filter((e) => e.id !== body.id);
    } else if (method === "POST") {
      const id = typeof body.clientId === "string" ? body.clientId : crypto.randomUUID();
      const now = new Date().toISOString();
      entries = [
        {
          id,
          owner_key: "local",
          entry_date:
            typeof body.entryDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.entryDate)
              ? body.entryDate
              : today,
          work_text: "",
          finance_text: "",
          gratitude_text: String(body.gratitudeText ?? ""),
          gratitude_severity: (body.gratitudeSeverity as GratitudeSeverity) ?? "P2",
          created_at: now,
          updated_at: now,
        },
        ...entries,
      ];
    } else if (method === "PATCH" && typeof body.id === "string") {
      entries = entries.map((entry) => {
        if (entry.id !== body.id) return entry;
        return {
          ...entry,
          gratitude_text:
            body.gratitudeText !== undefined ? String(body.gratitudeText) : entry.gratitude_text,
          gratitude_severity:
            (body.gratitudeSeverity as GratitudeSeverity) ?? entry.gratitude_severity,
          entry_date:
            typeof body.entryDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.entryDate)
              ? body.entryDate
              : entry.entry_date,
          updated_at: new Date().toISOString(),
        };
      });
    }
    next = rebuildGratitudes(next, entries, today);
  }

  const plate = [...next.tasks, ...next.finished];
  next.dailyScore = computeDailyScore(plate, today, (iso) => sgtDateString(new Date(iso)));
  return next;
}

export function applyMutationQueue(
  data: OfflineDashboard,
  queue = readMutationQueue(),
): OfflineDashboard {
  return queue.reduce((acc, item) => applyMutationToDashboard(acc, item), data);
}

export function hydrateOfflineDashboard(): { me: OfflineMe; data: OfflineDashboard } | null {
  const cache = readJournalCache();
  if (!cache) return null;
  return { me: cache.me, data: applyMutationQueue(cache.data) };
}

const QUEUEABLE = new Set(["/api/tasks", "/api/gratitude", "/api/cheer-ups", "/api/worries"]);

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

/** Network fetch that queues journal edits when the device is offline. */
export async function offlineFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const method = (init.method ?? "GET").toUpperCase();
  const mutating = method !== "GET" && method !== "HEAD";

  const queueLocal = () => {
    let body: Record<string, unknown> = {};
    if (typeof init.body === "string" && init.body) {
      try {
        body = JSON.parse(init.body) as Record<string, unknown>;
      } catch {
        body = {};
      }
    }
    if (method === "POST" && !body.clientId) {
      body.clientId = crypto.randomUUID();
    }
    enqueueMutation({ path, method, body });
    return jsonResponse({
      queued: true,
      message: "Saved offline — will sync when you’re back online.",
      task: body.clientId ? { id: body.clientId } : undefined,
      entry: body.clientId ? { id: body.clientId } : undefined,
    });
  };

  if (mutating && QUEUEABLE.has(path) && isBrowserOffline()) {
    return queueLocal();
  }

  try {
    const res = await fetch(path, init);
    if (!mutating && res.ok) {
      // Cache GET payloads used for offline reopen.
      try {
        const clone = res.clone();
        const json = await clone.json();
        if (path.startsWith("/api/journal") && json?.today) {
          const meCache = readJournalCache()?.me;
          if (meCache) writeJournalCache(meCache, json as OfflineDashboard);
        }
        if (path.startsWith("/api/me") && json) {
          const prev = readJournalCache();
          if (prev) writeJournalCache(json as OfflineMe, prev.data);
          else if (canUseStorage()) {
            window.localStorage.setItem(
              "duskline.me-offline.v1",
              JSON.stringify(json),
            );
          }
        }
        if (path.startsWith("/api/cheer-ups") || path.startsWith("/api/worries")) {
          if (canUseStorage()) {
            window.localStorage.setItem(`duskline.cache:${path.split("?")[0]}`, JSON.stringify(json));
          }
          if (readMutationQueue().some((item) => item.path === path.split("?")[0])) {
            return jsonResponse(applySideListQueue(path.split("?")[0]!, json as Record<string, unknown>));
          }
        }
      } catch {
        // Ignore cache write failures.
      }
    }
    return res;
  } catch {
    if (mutating && QUEUEABLE.has(path)) return queueLocal();
    if (!mutating) {
      if (path.startsWith("/api/journal")) {
        const hydrated = hydrateOfflineDashboard();
        if (hydrated) return jsonResponse(hydrated.data);
      }
      if (path.startsWith("/api/me")) {
        const cache = readJournalCache();
        if (cache) return jsonResponse(cache.me);
        if (canUseStorage()) {
          const raw = window.localStorage.getItem("duskline.me-offline.v1");
          if (raw) return jsonResponse(JSON.parse(raw));
        }
      }
      if ((path.startsWith("/api/cheer-ups") || path.startsWith("/api/worries")) && canUseStorage()) {
        const raw = window.localStorage.getItem(`duskline.cache:${path.split("?")[0]}`);
        if (raw) {
          const json = JSON.parse(raw) as Record<string, unknown>;
          return jsonResponse(applySideListQueue(path.split("?")[0]!, json));
        }
      }
    }
    throw new Error("offline");
  }
}

export async function flushMutationQueue(): Promise<{ flushed: number; failed: number }> {
  if (isBrowserOffline()) return { flushed: 0, failed: 0 };
  let flushed = 0;
  let failed = 0;
  while (true) {
    const queue = readMutationQueue();
    const item = queue[0];
    if (!item) break;
    const body = { ...item.body };
    const clientId = typeof body.clientId === "string" ? body.clientId : null;
    delete body.clientId;
    try {
      const res = await fetch(item.path, {
        method: item.method,
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok && res.status !== 404) {
        failed += 1;
        break;
      }
      if (clientId && res.ok) {
        const json = (await res.json()) as { task?: { id?: string }; entry?: { id?: string } };
        const serverId = json.task?.id ?? json.entry?.id;
        if (serverId) replaceIdInQueue(clientId, serverId);
      }
      writeMutationQueue(readMutationQueue().filter((row) => row.id !== item.id));
      flushed += 1;
    } catch {
      failed += 1;
      break;
    }
  }
  return { flushed, failed };
}

export function pendingMutationCount() {
  return readMutationQueue().length;
}

function applySideListQueue(path: string, json: Record<string, unknown>): Record<string, unknown> {
  const queue = readMutationQueue().filter((item) => item.path === path);
  if (path === "/api/cheer-ups") {
    let items = Array.isArray(json.cheerUps) ? [...(json.cheerUps as Record<string, unknown>[])] : [];
    for (const item of queue) {
      const body = item.body;
      if (item.method === "DELETE" && typeof body.id === "string") {
        items = items.filter((row) => row.id !== body.id);
      } else if (item.method === "PATCH" && typeof body.id === "string") {
        items = items.map((row) =>
          row.id === body.id
            ? { ...row, title: body.title ?? row.title, new_to_try: body.newToTry ?? row.new_to_try }
            : row,
        );
      } else if (item.method === "POST") {
        const id = typeof body.clientId === "string" ? body.clientId : crypto.randomUUID();
        items = [
          {
            id,
            title: body.title,
            new_to_try: Boolean(body.newToTry),
            created_at: item.createdAt,
            updated_at: item.createdAt,
          },
          ...items,
        ];
      }
    }
    return { ...json, cheerUps: items };
  }
  if (path === "/api/worries") {
    let items = Array.isArray(json.worries) ? [...(json.worries as Record<string, unknown>[])] : [];
    for (const item of queue) {
      const body = item.body;
      if (item.method === "DELETE" && typeof body.id === "string") {
        items = items.filter((row) => row.id !== body.id);
      } else if (item.method === "PATCH" && typeof body.id === "string") {
        items = items.map((row) => (row.id === body.id ? { ...row, title: body.title ?? row.title } : row));
      } else if (item.method === "POST") {
        const id = typeof body.clientId === "string" ? body.clientId : crypto.randomUUID();
        items = [{ id, title: body.title, notes: [], created_at: item.createdAt }, ...items];
      }
    }
    return { ...json, worries: items };
  }
  return json;
}

/** Local cheer/worry list after an offline mutation, for UI refresh. */
export function readSideListCache(path: "/api/cheer-ups" | "/api/worries"): Record<string, unknown> | null {
  if (!canUseStorage()) return null;
  try {
    const raw = window.localStorage.getItem(`duskline.cache:${path}`);
    const base = raw ? (JSON.parse(raw) as Record<string, unknown>) : path === "/api/cheer-ups" ? { cheerUps: [] } : { worries: [] };
    return applySideListQueue(path, base);
  } catch {
    return null;
  }
}
