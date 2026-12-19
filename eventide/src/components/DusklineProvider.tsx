"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  startTransition,
  type ReactNode,
} from "react";
import {
  uploadAttachmentFile,
  type PendingFile,
} from "./AttachmentsPanel";
import type { AttachmentMeta } from "@/lib/attachments";
import type { ActiveGratitude } from "@/lib/gratitude";
import type { ScoreJournalEntry } from "@/lib/score-history";
import { computeDailyScore, type DailyScore } from "@/lib/score";
import { sortTasksByCreatedDesc } from "@/lib/home-tasks";
import { DEFAULT_OWNER_SETTINGS, type OwnerSettings } from "@/lib/settings";
import { isBlankHtml, sanitizeHtml } from "@/lib/rich-text";
import {
  flushMutationQueue,
  hydrateOfflineDashboard,
  isBrowserOffline,
  offlineFetch,
  pendingMutationCount,
  writeJournalCache,
} from "@/lib/offline-journal";
import { addDays, msUntilNextSgtMidnight, sgtDateString } from "@/lib/time";
import type {
  Category,
  CategoryRow,
  GratitudeSeverity,
  JournalEntry,
  Severity,
  Task,
} from "@/lib/types";

export type Dashboard = {
  today: string;
  todayEntry: JournalEntry | null;
  entries: JournalEntry[];
  tasks: Task[];
  backlog: Task[];
  finished: Task[];
  activeGratitudes: ActiveGratitude[];
  coolingGratitudes?: ActiveGratitude[];
  expiredGratitudes?: ActiveGratitude[];
  allGratitudes?: ActiveGratitude[];
  categories: CategoryRow[];
  settings?: OwnerSettings;
  dailyScore?: DailyScore;
  scoreHistory?: ScoreJournalEntry[];
  attachmentsByJournalId?: Record<string, AttachmentMeta[]>;
  attachmentsByTaskId?: Record<string, AttachmentMeta[]>;
};

export type ActivityRow = {
  id: string;
  action: string;
  summary: string;
  created_at: string;
};

export type Me = {
  name: string;
  email?: string | null;
  simulated?: boolean;
  authMethod?: "password" | "cursor";
  /** True when this journal owner can sign in with email + password. */
  hasPassword?: boolean;
  persistence?: "postgres" | "local-file";
  stayLoggedIn?: boolean;
  profile?: {
    firstSeenAt: string;
    lastSeenAt: string;
    visitCount: number;
  };
  activity?: ActivityRow[];
  todaySgt: string;
  restDay?: boolean;
  restReason?: "weekend" | "public_holiday" | null;
  restLabel?: string | null;
  restWeekend?: boolean;
  restMessage?: string;
  dayMark?: {
    kind: "weekend" | "public_holiday";
    mark: string;
    detail: string;
    weekend: boolean;
  } | null;
  promptsActive?: boolean;
  eveningDue: boolean;
  morningWindow: boolean;
  schedules: {
    eveningPrompt: string;
    morningGratitude: string;
    weeklyReview?: string;
    skipPromptsOn?: string;
  };
};

export type IntentionDraft = {
  key: string;
  category: Category;
  title: string;
  severity: Severity;
  pendingAttachments: PendingFile[];
};

export const TASK_SEVERITIES: Severity[] = ["P0", "P1", "P2", "P3"];

export function newIntention(category: Category = "work_learn"): IntentionDraft {
  return {
    key: crypto.randomUUID(),
    category,
    title: "",
    severity: category === "freedom" ? "P2" : "P1",
    pendingAttachments: [],
  };
}

type DusklineContextValue = {
  me: Me | null;
  data: Dashboard | null;
  signedOut: boolean;
  error: string | null;
  busy: boolean;
  toast: string | null;
  intentions: IntentionDraft[];
  gratitudeText: string;
  gratitudeSeverity: GratitudeSeverity;
  writeOnRestDay: boolean;
  gratitudePending: PendingFile[];
  savingKey: string | null;
  liveScore: DailyScore;
  setError: (v: string | null) => void;
  setBusy: (v: boolean) => void;
  setToast: (v: string | null) => void;
  setIntentions: (v: IntentionDraft[]) => void;
  setGratitudeText: (v: string) => void;
  setGratitudeSeverity: (v: GratitudeSeverity) => void;
  setWriteOnRestDay: (v: boolean) => void;
  setGratitudePending: (v: PendingFile[]) => void;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  saveIntention: (key: string) => Promise<void>;
  saveGratitudeItem: () => Promise<boolean>;
  taskAction: (
    id: string,
    action: "postpone" | "complete" | "reopen" | "toggle_before_work",
  ) => Promise<boolean>;
  openTasks: Task[];
  mustDos: Task[];
  beforeWork: Task[];
  dueToday: Task[];
  upcoming: Task[];
  backlog: Task[];
  finished: Task[];
  activeGratitudes: ActiveGratitude[];
  coolingGratitudes: ActiveGratitude[];
  expiredGratitudes: ActiveGratitude[];
  allGratitudes: ActiveGratitude[];
  categories: CategoryRow[];
  categoryLabels: Record<string, string>;
  categoryIcons: Record<string, string>;
  categorySlugs: string[];
  gratitudes: JournalEntry[];
  settings: OwnerSettings;
};

const DusklineContext = createContext<DusklineContextValue | null>(null);

export function useDuskline() {
  const ctx = useContext(DusklineContext);
  if (!ctx) throw new Error("useDuskline must be used within DusklineProvider");
  return ctx;
}

export function DusklineProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [data, setData] = useState<Dashboard | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [intentions, setIntentions] = useState<IntentionDraft[]>([
    newIntention("work_learn"),
  ]);
  const [gratitudeText, setGratitudeText] = useState("");
  const [gratitudeSeverity, setGratitudeSeverity] = useState<GratitudeSeverity>("P2");
  const [writeOnRestDay, setWriteOnRestDay] = useState(false);
  const [gratitudePending, setGratitudePending] = useState<PendingFile[]>([]);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const applyCachedJournal = useCallback(() => {
    const cached = hydrateOfflineDashboard();
    if (!cached) return false;
    startTransition(() => {
      setSignedOut(false);
      setMe(cached.me as Me);
      setData(cached.data as Dashboard);
    });
    return true;
  }, []);

  const refresh = useCallback(async () => {
    setError(null);
    try {
      if (!isBrowserOffline() && pendingMutationCount() > 0) {
        await flushMutationQueue();
      }
      const [meRes, dashRes] = await Promise.all([
        offlineFetch("/api/me", { cache: "no-store" }),
        offlineFetch("/api/journal", { cache: "no-store" }),
      ]);
      if (meRes.status === 401 || dashRes.status === 401) {
        setSignedOut(true);
        setMe(null);
        setData(null);
        return;
      }
      if (!meRes.ok || !dashRes.ok) {
        if (applyCachedJournal()) {
          setError(null);
          return;
        }
        setError("Could not load your journal. Try again.");
        return;
      }
      const meJson = (await meRes.json()) as Me;
      const dashJson = (await dashRes.json()) as Dashboard;
      writeJournalCache(meJson as unknown as Record<string, unknown>, dashJson);
      const hydrated = hydrateOfflineDashboard();
      startTransition(() => {
        setSignedOut(false);
        setMe(meJson);
        setData((hydrated?.data as Dashboard) ?? dashJson);
      });
    } catch {
      if (applyCachedJournal()) {
        setError(null);
        return;
      }
      setError("Could not load your journal. Try again.");
    }
  }, [applyCachedJournal]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Client SGT calendar day — flips at 00:00 SGT (end of prior day 23:59) so the
  // score chip can zero immediately without waiting on the journal fetch.
  const [clockToday, setClockToday] = useState(() => sgtDateString());

  useEffect(() => {
    if (signedOut) return;
    let cancelled = false;
    let timeoutId = 0;
    let intervalId = 0;

    const syncSgtDay = (opts?: { forceRefresh?: boolean }) => {
      const liveToday = sgtDateString();
      setClockToday((prev) => (prev === liveToday ? prev : liveToday));
      const known = data?.today ?? me?.todaySgt ?? "";
      if (opts?.forceRefresh || (known && known !== liveToday)) {
        void refresh();
      }
    };

    const armMidnight = () => {
      window.clearTimeout(timeoutId);
      // Fire just after 00:00 SGT (= the instant 23:59:59.xxx rolls over).
      const wait = msUntilNextSgtMidnight() + 250;
      timeoutId = window.setTimeout(() => {
        if (cancelled) return;
        syncSgtDay({ forceRefresh: true });
        armMidnight();
      }, wait);
    };

    armMidnight();
    // Catch a tab that slept through the midnight timeout.
    intervalId = window.setInterval(() => syncSgtDay(), 30_000);

    const onVisible = () => {
      if (document.visibilityState === "visible") syncSgtDay();
    };
    const onFocus = () => syncSgtDay();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onFocus);
    };
  }, [signedOut, refresh, data?.today, me?.todaySgt]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const settings = data?.settings ?? DEFAULT_OWNER_SETTINGS;
  // Prefer the live SGT clock so score resets at 23:59→00:00 even before /api/journal returns.
  const todayForScore = clockToday || data?.today || me?.todaySgt || sgtDateString();
  const liveScore = computeDailyScore(
    [...(data?.tasks ?? []), ...(data?.finished ?? [])],
    todayForScore,
    (iso) => sgtDateString(new Date(iso)),
    settings.scoreWeights,
  );

  useEffect(() => {
    document.documentElement.dataset.scoreBand = liveScore.band;
    document.body.dataset.scoreBand = liveScore.band;
    return () => {
      delete document.documentElement.dataset.scoreBand;
      delete document.body.dataset.scoreBand;
    };
  }, [liveScore.band]);

  async function signOut() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setSignedOut(true);
      setMe(null);
      setData(null);
      setToast("Signed out.");
    } finally {
      setBusy(false);
    }
  }

  async function uploadPending(
    files: PendingFile[],
    target: { journalEntryId?: string; taskId?: string },
  ) {
    for (const item of files) {
      const uploaded = await uploadAttachmentFile({
        file: item.file,
        journalEntryId: target.journalEntryId,
        taskId: target.taskId,
      });
      if (!uploaded.ok) {
        setError(uploaded.error);
        return false;
      }
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    }
    return true;
  }

  async function saveIntention(key: string) {
    const item = intentions.find((i) => i.key === key);
    if (!item) return;
    const { isBlankHtml, sanitizeHtml } = await import("@/lib/rich-text");
    const title = sanitizeHtml(item.title);
    if (isBlankHtml(title)) {
      setError("Write a journal before saving.");
      return;
    }
    setSavingKey(key);
    setBusy(true);
    setError(null);
    try {
      const today = data?.today ?? me?.todaySgt ?? sgtDateString();
      const res = await offlineFetch("/api/tasks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action: "create",
          category: item.category,
          title,
          severity: item.severity,
          dueDate: addDays(today, 1),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save journal.");
        return;
      }
      const taskId = json.task?.id as string | undefined;
      if (taskId && item.pendingAttachments.length > 0) {
        const ok = await uploadPending(item.pendingAttachments, { taskId });
        if (!ok) return;
      }
      setIntentions(
        intentions.map((i) =>
          i.key === key
            ? { ...newIntention(i.category), key: i.key, severity: i.severity }
            : i,
        ),
      );
      const n = item.pendingAttachments.length;
      setToast(
        n > 0
          ? `Journal saved with ${n} attachment${n === 1 ? "" : "s"}.`
          : "Journal saved.",
      );
      await refresh();
    } finally {
      setBusy(false);
      setSavingKey(null);
    }
  }

  async function saveGratitudeItem() {
    const { isBlankHtml, sanitizeHtml } = await import("@/lib/rich-text");
    const text = sanitizeHtml(gratitudeText);
    if (isBlankHtml(text)) {
      setError("Write a gratitude before saving.");
      return false;
    }
    setSavingKey("gratitude");
    setBusy(true);
    setError(null);
    try {
      const res = await offlineFetch("/api/gratitude", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          gratitudeText: text,
          gratitudeSeverity,
          entryDate: data?.today ?? me?.todaySgt,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Could not save gratitude.");
        return false;
      }
      const entryId = json.entry?.id as string | undefined;
      const pendingCount = gratitudePending.length;
      if (entryId && pendingCount > 0) {
        const ok = await uploadPending(gratitudePending, { journalEntryId: entryId });
        if (!ok) return false;
        setGratitudePending([]);
      }
      const days =
        (json.gratitudeMornings as number | undefined) ??
        settings.gratitudeMorningDays[gratitudeSeverity];
      setGratitudeText("");
      setGratitudePending([]);
      setToast(
        pendingCount > 0
          ? `Gratitude saved with ${pendingCount} attachment${pendingCount === 1 ? "" : "s"} · ${days} morning${days === 1 ? "" : "s"}.`
          : `Gratitude saved · surfaces for ${days} morning${days === 1 ? "" : "s"}.`,
      );
      await refresh();
      return true;
    } finally {
      setBusy(false);
      setSavingKey(null);
    }
  }

  async function taskAction(
    id: string,
    action: "postpone" | "complete" | "reopen" | "toggle_before_work",
  ): Promise<boolean> {
    setBusy(true);
    try {
      const res = await offlineFetch("/api/tasks", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Action failed.");
        return false;
      }
      setToast(
        json.message ||
          (action === "postpone"
            ? "Moved to tomorrow."
            : action === "reopen"
              ? "Reopened."
              : "Done."),
      );
      await refresh();
      return true;
    } finally {
      setBusy(false);
    }
  }

  const openTasks = (data?.tasks ?? []).filter((t) => !t.is_backlog || t.must_do);
  const todayKey = data?.today ?? "";
  const isDueByToday = (t: Task) =>
    Boolean(t.due_date) && String(t.due_date).slice(0, 10) <= todayKey;
  const mustDos = sortTasksByCreatedDesc(openTasks.filter((t) => t.must_do));
  const beforeWork = sortTasksByCreatedDesc(
    openTasks.filter((t) => !t.must_do && t.before_work && isDueByToday(t)),
  );
  const dueToday = sortTasksByCreatedDesc(
    openTasks.filter((t) => !t.must_do && !t.before_work && isDueByToday(t)),
  );
  const upcoming = sortTasksByCreatedDesc(openTasks.filter((t) => !t.must_do && !isDueByToday(t)));
  const backlog = sortTasksByCreatedDesc(data?.backlog ?? []);
  const finished = data?.finished ?? [];
  const activeGratitudes = data?.activeGratitudes ?? [];
  const coolingGratitudes = data?.coolingGratitudes ?? [];
  const expiredGratitudes = data?.expiredGratitudes ?? [];
  const allGratitudes = data?.allGratitudes ?? [];
  const categories = data?.categories ?? [];
  const categoryLabels = Object.fromEntries(categories.map((c) => [c.slug, c.label]));
  const categoryIcons = Object.fromEntries(categories.map((c) => [c.slug, c.icon]));
  const categorySlugs = categories.map((c) => c.slug);
  const gratitudes = (data?.entries ?? []).filter((e) => !isBlankHtml(e.gratitude_text));

  const value: DusklineContextValue = {
    me,
    data,
    signedOut,
    error,
    busy,
    toast,
    intentions,
    gratitudeText,
    gratitudeSeverity,
    writeOnRestDay,
    gratitudePending,
    savingKey,
    liveScore,
    setError,
    setBusy,
    setToast,
    setIntentions,
    setGratitudeText,
    setGratitudeSeverity,
    setWriteOnRestDay,
    setGratitudePending,
    refresh,
    signOut,
    saveIntention,
    saveGratitudeItem,
    taskAction,
    openTasks,
    mustDos,
    beforeWork,
    dueToday,
    upcoming,
    backlog,
    finished,
    activeGratitudes,
    coolingGratitudes,
    expiredGratitudes,
    allGratitudes,
    categories,
    categoryLabels,
    categoryIcons,
    categorySlugs,
    gratitudes,
    settings,
  };

  return <DusklineContext.Provider value={value}>{children}</DusklineContext.Provider>;
}
