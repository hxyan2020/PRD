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
import { DEFAULT_OWNER_SETTINGS, type OwnerSettings } from "@/lib/settings";
import { isBlankHtml } from "@/lib/rich-text";
import { addDays, sgtDateString } from "@/lib/time";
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

export type PostponePanel = {
  category: Category;
  categoryLabel: string;
  prompt: string;
  backlogDraft: string;
  backlogSeverity: Severity;
  recommendations: { id: string; title: string; severity: Severity; reason: string }[];
  selected: Record<string, boolean>;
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

type EventideContextValue = {
  me: Me | null;
  data: Dashboard | null;
  signedOut: boolean;
  error: string | null;
  busy: boolean;
  toast: string | null;
  panel: PostponePanel | null;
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
  setPanel: (v: PostponePanel | null) => void;
  setIntentions: (v: IntentionDraft[]) => void;
  setGratitudeText: (v: string) => void;
  setGratitudeSeverity: (v: GratitudeSeverity) => void;
  setWriteOnRestDay: (v: boolean) => void;
  setGratitudePending: (v: PendingFile[]) => void;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
  saveIntention: (key: string) => Promise<void>;
  saveGratitudeItem: () => Promise<void>;
  taskAction: (
    id: string,
    action: "postpone" | "complete" | "reopen" | "toggle_before_work",
  ) => Promise<void>;
  submitPostponePanel: () => Promise<void>;
  openTasks: Task[];
  mustDos: Task[];
  beforeWork: Task[];
  dueToday: Task[];
  upcoming: Task[];
  backlog: Task[];
  finished: Task[];
  activeGratitudes: ActiveGratitude[];
  categories: CategoryRow[];
  categoryLabels: Record<string, string>;
  categoryIcons: Record<string, string>;
  categorySlugs: string[];
  gratitudes: JournalEntry[];
  settings: OwnerSettings;
};

const EventideContext = createContext<EventideContextValue | null>(null);

export function useEventide() {
  const ctx = useContext(EventideContext);
  if (!ctx) throw new Error("useEventide must be used within EventideProvider");
  return ctx;
}

export function EventideProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null>(null);
  const [data, setData] = useState<Dashboard | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [panel, setPanel] = useState<PostponePanel | null>(null);
  const [intentions, setIntentions] = useState<IntentionDraft[]>([
    newIntention("work_learn"),
  ]);
  const [gratitudeText, setGratitudeText] = useState("");
  const [gratitudeSeverity, setGratitudeSeverity] = useState<GratitudeSeverity>("P2");
  const [writeOnRestDay, setWriteOnRestDay] = useState(false);
  const [gratitudePending, setGratitudePending] = useState<PendingFile[]>([]);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setError(null);
    const [meRes, dashRes] = await Promise.all([
      fetch("/api/me", { cache: "no-store" }),
      fetch("/api/journal", { cache: "no-store" }),
    ]);
    if (meRes.status === 401 || dashRes.status === 401) {
      setSignedOut(true);
      setMe(null);
      setData(null);
      return;
    }
    if (!meRes.ok || !dashRes.ok) {
      setError("Could not load your journal. Try again.");
      return;
    }
    const meJson = (await meRes.json()) as Me;
    const dashJson = (await dashRes.json()) as Dashboard;
    startTransition(() => {
      setSignedOut(false);
      setMe(meJson);
      setData(dashJson);
      if (dashJson.todayEntry) {
        setGratitudeText(dashJson.todayEntry.gratitude_text || "");
        if (dashJson.todayEntry.gratitude_severity) {
          setGratitudeSeverity(dashJson.todayEntry.gratitude_severity);
        }
      }
    });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const settings = data?.settings ?? DEFAULT_OWNER_SETTINGS;
  const todayForScore = data?.today ?? me?.todaySgt ?? "";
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
      const res = await fetch("/api/tasks", {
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
      return;
    }
    setSavingKey("gratitude");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/gratitude", {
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
        return;
      }
      const entryId = json.entry?.id as string | undefined;
      const pendingCount = gratitudePending.length;
      if (entryId && pendingCount > 0) {
        const ok = await uploadPending(gratitudePending, { journalEntryId: entryId });
        if (!ok) return;
        setGratitudePending([]);
      }
      const days =
        (json.gratitudeMornings as number | undefined) ??
        settings.gratitudeMorningDays[gratitudeSeverity];
      setToast(
        pendingCount > 0
          ? `Gratitude saved with ${pendingCount} attachment${pendingCount === 1 ? "" : "s"} · ${days} morning${days === 1 ? "" : "s"}.`
          : `Gratitude saved · surfaces for ${days} morning${days === 1 ? "" : "s"}.`,
      );
      await refresh();
    } finally {
      setBusy(false);
      setSavingKey(null);
    }
  }

  async function taskAction(
    id: string,
    action: "postpone" | "complete" | "reopen" | "toggle_before_work",
  ) {
    setBusy(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Action failed.");
        return;
      }
      if (action === "postpone") {
        const selected: Record<string, boolean> = {};
        for (const r of json.recommendations ?? []) selected[r.id] = true;
        setPanel({
          category: json.category,
          categoryLabel: json.categoryLabel,
          prompt: json.prompt,
          backlogDraft: "",
          backlogSeverity: "P2",
          recommendations: json.recommendations ?? [],
          selected,
        });
        setToast(json.message);
      } else {
        setToast(json.message || (action === "reopen" ? "Reopened." : "Done."));
      }
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function submitPostponePanel() {
    if (!panel) return;
    setBusy(true);
    try {
      const titles = panel.backlogDraft
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      if (titles.length > 0) {
        for (const title of titles) {
          const res = await fetch("/api/tasks", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              action: "create_backlog",
              title,
              category: panel.category,
              severity: panel.backlogSeverity,
            }),
          });
          const json = await res.json();
          if (!res.ok) {
            setError(json.error || "Could not save backlog.");
            return;
          }
        }
      }
      const ids = Object.entries(panel.selected)
        .filter(([, on]) => on)
        .map(([id]) => id);
      if (ids.length > 0) {
        const res = await fetch("/api/tasks", {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ action: "promote_must", ids }),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || "Could not promote must-dos.");
          return;
        }
        setToast(json.message);
      } else if (titles.length > 0) {
        setToast(
          `Added ${titles.length} backlog item${titles.length === 1 ? "" : "s"} to ${panel.categoryLabel}.`,
        );
      }
      setPanel(null);
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  const openTasks = (data?.tasks ?? []).filter((t) => !t.is_backlog || t.must_do);
  const mustDos = openTasks.filter((t) => t.must_do);
  const beforeWork = openTasks.filter((t) => !t.must_do && t.before_work);
  const dueToday = openTasks.filter(
    (t) =>
      !t.must_do &&
      !t.before_work &&
      String(t.due_date).slice(0, 10) <= (data?.today ?? ""),
  );
  const upcoming = openTasks.filter(
    (t) =>
      !t.must_do &&
      !t.before_work &&
      String(t.due_date).slice(0, 10) > (data?.today ?? ""),
  );
  const backlog = data?.backlog ?? [];
  const finished = data?.finished ?? [];
  const activeGratitudes = data?.activeGratitudes ?? [];
  const categories = data?.categories ?? [];
  const categoryLabels = Object.fromEntries(categories.map((c) => [c.slug, c.label]));
  const categoryIcons = Object.fromEntries(categories.map((c) => [c.slug, c.icon]));
  const categorySlugs = categories.map((c) => c.slug);
  const gratitudes = (data?.entries ?? []).filter((e) => !isBlankHtml(e.gratitude_text));

  const value: EventideContextValue = {
    me,
    data,
    signedOut,
    error,
    busy,
    toast,
    panel,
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
    setPanel,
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
    submitPostponePanel,
    openTasks,
    mustDos,
    beforeWork,
    dueToday,
    upcoming,
    backlog,
    finished,
    activeGratitudes,
    categories,
    categoryLabels,
    categoryIcons,
    categorySlugs,
    gratitudes,
    settings,
  };

  return <EventideContext.Provider value={value}>{children}</EventideContext.Provider>;
}
