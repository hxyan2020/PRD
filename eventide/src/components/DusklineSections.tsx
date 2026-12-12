"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { isBlankHtml } from "@/lib/rich-text";
import { AttachmentsPanel, EMPTY_ATTACHMENTS } from "./AttachmentsPanel";
import { CategoryFilter } from "./CategoryFilter";
import { CategoryManager } from "./CategoryManager";
import { CheerUps } from "./CheerUps";
import { DayJournal } from "./DayJournal";
import { FinishedHistory } from "./FinishedHistory";
import { GratitudeNoteList } from "./GratitudeNoteList";
import { RichTextEditor } from "./RichTextEditor";
import { ComposeExpand } from "./ComposeExpand";
import { TaskComposer } from "./TaskComposer";
import { WorkTimer } from "./WorkTimer";
import { WorryCorner } from "./WorryCorner";
import { useDuskline } from "./DusklineProvider";
import { SeverityPicker } from "./duskline-ui";
import { TaskList } from "./TaskList";
import { GRATITUDE_SEVERITIES, type ActiveGratitude } from "@/lib/gratitude";
import { filterTasksByCategories } from "@/lib/home-tasks";
import { sgtDateString } from "@/lib/time";
import type { GratitudeSeverity, Task } from "@/lib/types";
import { HomeWeeklyReport } from "./HomeWeeklyReport";
import { LandingPage } from "./LandingPage";
import { AccountPassword } from "./AccountPassword";
import { SettingsWeights } from "./SettingsWeights";

const HOME_GRATITUDE_ROTATE_MS = 5_000;
/** Horizontal swipe distance (px) before the Home gratitude card advances. */
const HOME_GRATITUDE_SWIPE_PX = 48;

function NeedSignIn({ area }: { area: string }) {
  return (
    <section className="section">
      <h3 className="page-title">{area}</h3>
      <p className="quiet-status">Sign in to use {area}.</p>
      <div className="cta-row">
        <Link className="btn-primary" href="/signin">
          Sign in
        </Link>
        <Link className="btn-ghost" href="/settings">
          Settings
        </Link>
        <Link className="btn-ghost" href="/">
          Home
        </Link>
      </div>
    </section>
  );
}

export function HomeSection() {
  const { me, signedOut, data, finished, coolingGratitudes, categoryLabels } = useDuskline();

  if (signedOut) {
    return <LandingPage />;
  }

  const today = data?.today ?? sgtDateString();
  const openIncludingBacklog = data?.tasks ?? [];

  return (
    <section className="section home-board" id="home">
      <div className="home-board-head">
        <h3 className="page-title">Home</h3>
        {me?.restDay ? (
          <p className="quiet-status">{me.restMessage || "Quiet day · Singapore"}</p>
        ) : null}
      </div>

      <GratitudeNotesPreview
        className="home-gratitude-preview"
        entries={coolingGratitudes}
        title="Gratitude"
        today={today}
        attachmentsByJournalId={data?.attachmentsByJournalId}
        rotate
        href="/gratitude"
      />

      <DayJournal
        embedded
        scoreHistory={data?.scoreHistory ?? []}
        openTasks={openIncludingBacklog}
        finishedTasks={finished}
      />

      <HomeWeeklyReport
        finished={finished}
        today={today}
        scoreHistory={data?.scoreHistory ?? []}
        categoryLabels={categoryLabels}
      />
    </section>
  );
}

function useTaskListProps() {
  const {
    busy,
    setBusy,
    setError,
    setToast,
    refresh,
    categories,
    data,
    categoryLabels,
    categoryIcons,
    taskAction,
  } = useDuskline();
  return {
    busy,
    onAction: taskAction,
    labels: categoryLabels,
    icons: categoryIcons,
    attachmentsByTaskId: data?.attachmentsByTaskId,
    categories,
    today: data?.today ?? sgtDateString(),
    onBusy: setBusy,
    onError: setError,
    onToast: setToast,
    onChanged: refresh,
  };
}

function StartTaskBox({
  title,
  count,
  empty,
  tasks,
  listProps,
  tone,
}: {
  title: string;
  count: number;
  empty: string;
  tasks: Task[];
  listProps: ReturnType<typeof useTaskListProps>;
  tone?: "must" | "before" | "today" | "upcoming" | "backlog";
}) {
  return (
    <div className={`start-task-box${tone ? ` start-task-box-${tone}` : ""}`}>
      <div className="start-task-box-head">
        <h4>{title}</h4>
        <span className="start-task-box-count" aria-label={`${count} tasks`}>
          {count}
        </span>
      </div>
      {tasks.length === 0 ? (
        <p className="empty quiet">{empty}</p>
      ) : (
        <TaskList tasks={tasks} {...listProps} />
      )}
    </div>
  );
}

function StartTaskBoxes() {
  const { mustDos, beforeWork, dueToday, upcoming, backlog, categories } = useDuskline();
  const listProps = useTaskListProps();
  const [categoryFilter, setCategoryFilter] = useState<string[]>([]);

  // Deep-link to a task: clear the filter so the row can mount and scroll into view.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.location.hash.startsWith("#task-")) return;
    setCategoryFilter([]);
  }, []);

  const filteredMust = useMemo(
    () => filterTasksByCategories(mustDos, categoryFilter),
    [mustDos, categoryFilter],
  );
  const filteredBefore = useMemo(
    () => filterTasksByCategories(beforeWork, categoryFilter),
    [beforeWork, categoryFilter],
  );
  const filteredToday = useMemo(
    () => filterTasksByCategories(dueToday, categoryFilter),
    [dueToday, categoryFilter],
  );
  const filteredUpcoming = useMemo(
    () => filterTasksByCategories(upcoming, categoryFilter),
    [upcoming, categoryFilter],
  );
  const filteredBacklog = useMemo(
    () => filterTasksByCategories(backlog, categoryFilter),
    [backlog, categoryFilter],
  );

  const filterActive = categoryFilter.length > 0;
  const emptyFor = (base: string) =>
    filterActive ? "No tasks in the selected categories." : base;

  return (
    <div className="start-task-boxes">
      {categories.length > 0 ? (
        <CategoryFilter
          categories={categories}
          selected={categoryFilter}
          onChange={setCategoryFilter}
          label="Filter by category"
        />
      ) : null}
      {mustDos.length > 0 ? (
        <StartTaskBox
          title="Must do"
          count={filteredMust.length}
          empty={emptyFor("No must-do journals.")}
          tasks={filteredMust}
          listProps={listProps}
          tone="must"
        />
      ) : null}
      <div className="start-task-boxes-grid">
        <StartTaskBox
          title="Before work"
          count={filteredBefore.length}
          empty={emptyFor("Nothing before work.")}
          tasks={filteredBefore}
          listProps={listProps}
          tone="before"
        />
        <StartTaskBox
          title="Due today"
          count={filteredToday.length}
          empty={emptyFor("Nothing due today.")}
          tasks={filteredToday}
          listProps={listProps}
          tone="today"
        />
        <StartTaskBox
          title="Upcoming"
          count={filteredUpcoming.length}
          empty={emptyFor("Nothing upcoming.")}
          tasks={filteredUpcoming}
          listProps={listProps}
          tone="upcoming"
        />
        <StartTaskBox
          title="Backlog"
          count={filteredBacklog.length}
          empty={emptyFor("Backlog is empty.")}
          tasks={filteredBacklog}
          listProps={listProps}
          tone="backlog"
        />
      </div>
    </div>
  );
}

export function GratitudeSection() {
  const {
    signedOut,
    me,
    data,
    busy,
    gratitudeText,
    setGratitudeText,
    gratitudeSeverity,
    setGratitudeSeverity,
    writeOnRestDay,
    setWriteOnRestDay,
    gratitudePending,
    setGratitudePending,
    savingKey,
    setBusy,
    setError,
    setToast,
    refresh,
    saveGratitudeItem,
    allGratitudes,
    settings,
  } = useDuskline();
  if (signedOut) return <NeedSignIn area="Gratitude" />;
  const today = data?.today ?? "";
  return (
    <section className="section gratitude-page">
      <h3 className="page-title">Gratitude</h3>

      <ComposeExpand
        className="gratitude-compose"
        heading="Write tonight"
        buttonLabel="Write gratitude"
      >
        {({ close }) =>
          me?.restDay && !writeOnRestDay ? (
            <>
              <h4>Write tonight</h4>
              <div className="cta-row">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setWriteOnRestDay(true)}
                >
                  Write anyway
                </button>
                <button type="button" className="btn-ghost" onClick={close}>
                  Close
                </button>
              </div>
            </>
          ) : (
            <>
              <h4>Write tonight</h4>
              <div className="field editor-card gratitude-editor">
                <span className="editor-label">
                  One thing I am grateful for · mornings{" "}
                  {settings.gratitudeMorningDays[gratitudeSeverity]}
                </span>
                <RichTextEditor
                  value={gratitudeText}
                  disabled={busy}
                  placeholder="A quiet dinner, a clear decision, someone’s patience…"
                  ariaLabel="Gratitude"
                  onChange={setGratitudeText}
                />
                <SeverityPicker
                  value={gratitudeSeverity}
                  options={GRATITUDE_SEVERITIES}
                  onChange={(s) => setGratitudeSeverity(s as GratitudeSeverity)}
                  ariaLabel="Gratitude severity"
                />
                <AttachmentsPanel
                  embedded
                  compact
                  journalEntryId={null}
                  attachments={EMPTY_ATTACHMENTS}
                  pending={gratitudePending}
                  onPendingChange={setGratitudePending}
                  immediate={false}
                  busy={busy}
                  onBusy={setBusy}
                  onError={setError}
                  onToast={setToast}
                  onChanged={() => void refresh()}
                />
                <div className="cta-row">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={busy || isBlankHtml(gratitudeText)}
                    onClick={() => {
                      void saveGratitudeItem().then((ok) => {
                        if (ok) close();
                      });
                    }}
                  >
                    {savingKey === "gratitude" ? "Saving…" : "Save"}
                  </button>
                  <button type="button" className="btn-ghost" disabled={busy} onClick={close}>
                    Close
                  </button>
                </div>
              </div>
            </>
          )
        }
      </ComposeExpand>

      <div className="notes-box gratitude-morning">
        <h4>All notes</h4>
        {allGratitudes.length === 0 ? (
          <p className="empty">No saved gratitudes yet.</p>
        ) : (
          <GratitudeNoteList
            entries={allGratitudes}
            attachmentsByJournalId={data?.attachmentsByJournalId}
            today={today}
            busy={busy}
            onBusy={setBusy}
            onError={setError}
            onToast={setToast}
            onChanged={refresh}
            mode="all"
          />
        )}
      </div>
    </section>
  );
}

export function CheerUpsSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useDuskline();
  if (signedOut) return <NeedSignIn area="Cheer ups" />;
  return <CheerUps busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function WorriesSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useDuskline();
  if (signedOut) return <NeedSignIn area="Worries" />;
  return <WorryCorner busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function WorkTimeSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useDuskline();
  if (signedOut) return <NeedSignIn area="Work time" />;
  return <WorkTimer busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

/** @deprecated Day journal lives on Home — kept for any lingering imports. */
export function DayJournalSection() {
  return <HomeSection />;
}

/** @deprecated Prefer Home — /scores redirects to /. */
export function ScoresSection() {
  return <HomeSection />;
}

export function FinishedSection() {
  const {
    signedOut,
    busy,
    setBusy,
    setError,
    setToast,
    refresh,
    finished,
    expiredGratitudes,
    data,
  } = useDuskline();
  const listProps = useTaskListProps();
  useScrollToTaskHash(!signedOut && Boolean(data));
  if (signedOut) return <NeedSignIn area="Finished" />;
  const emptyGratitudes = expiredGratitudes.length === 0;
  return (
    <section className="section">
      <h3 className="page-title">Finished</h3>

      <div className="notes-box">
        <FinishedHistory
          finished={finished}
          listProps={listProps}
          ranges={["day", "week", "all"]}
          defaultRange="week"
          heading="Finished tasks"
        />
      </div>

      <div className="notes-box">
        <h4>Past cooling window</h4>
        {emptyGratitudes ? (
          <p className="empty">No gratitudes have left the cooling window yet.</p>
        ) : (
          <GratitudeNoteList
            entries={expiredGratitudes}
            attachmentsByJournalId={data?.attachmentsByJournalId}
            busy={busy}
            onBusy={setBusy}
            onError={setError}
            onToast={setToast}
            onChanged={refresh}
            mode="expired"
          />
        )}
      </div>
    </section>
  );
}

function sortActiveByRecent(entries: ActiveGratitude[]): ActiveGratitude[] {
  return [...entries].sort((a, b) => {
    const byDate = String(b.entry_date).localeCompare(String(a.entry_date));
    if (byDate !== 0) return byDate;
    return String(b.created_at ?? "").localeCompare(String(a.created_at ?? ""));
  });
}

function GratitudeNotesPreview({
  entries,
  title,
  today = "",
  attachmentsByJournalId,
  className = "",
  limit,
  rotate = false,
  href,
}: {
  entries: ActiveGratitude[];
  title: string;
  today?: string;
  attachmentsByJournalId?: Record<string, import("@/lib/attachments").AttachmentMeta[]>;
  className?: string;
  /** When set, only the N most recent notes are shown. */
  limit?: number;
  /** Cycle one card at a time through every active/cooling note. */
  rotate?: boolean;
  /** When set, the preview navigates here on tap (actions hidden). */
  href?: string;
}) {
  const { busy, setBusy, setError, setToast, refresh } = useDuskline();
  const recentFirst = useMemo(() => {
    const sorted = sortActiveByRecent(entries);
    return typeof limit === "number" ? sorted.slice(0, Math.max(0, limit)) : sorted;
  }, [entries, limit]);
  const entryIds = useMemo(() => recentFirst.map((e) => e.id).join("\0"), [recentFirst]);
  const [index, setIndex] = useState(0);
  /** Bumps when the user picks a dot / swipes so the auto-advance timer restarts. */
  const [rotateEpoch, setRotateEpoch] = useState(0);
  /** Direction of the latest manual advance for slide-in animation. */
  const [slideDir, setSlideDir] = useState<"next" | "prev" | null>(null);
  const swipeRef = useRef<{ x: number; y: number; id: number } | null>(null);
  const suppressClickRef = useRef(false);
  const canSwipe = rotate && recentFirst.length > 1;

  useEffect(() => {
    setIndex(0);
    setSlideDir(null);
  }, [entryIds]);

  useEffect(() => {
    if (!rotate || recentFirst.length <= 1) return;
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setSlideDir("next");
      setIndex((i) => (i + 1) % recentFirst.length);
    }, HOME_GRATITUDE_ROTATE_MS);
    return () => window.clearInterval(id);
  }, [rotate, recentFirst.length, entryIds, rotateEpoch]);

  if (recentFirst.length === 0) return null;

  const go = (delta: 1 | -1) => {
    if (!canSwipe) return;
    setSlideDir(delta > 0 ? "next" : "prev");
    setIndex((i) => (i + delta + recentFirst.length) % recentFirst.length);
    setRotateEpoch((n) => n + 1);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canSwipe) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // Drop a stale swipe suppress so a later tap can still open Gratitude
    // when the browser skipped the post-swipe click.
    suppressClickRef.current = false;
    swipeRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Capture is best-effort; swipe still works without it.
    }
  };

  const onPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < HOME_GRATITUDE_SWIPE_PX) return;
    if (Math.abs(dx) < Math.abs(dy) * 1.15) return;
    suppressClickRef.current = true;
    // Swipe left → next; swipe right → previous.
    go(dx < 0 ? 1 : -1);
  };

  const onPointerCancel = () => {
    swipeRef.current = null;
  };

  const shown = rotate
    ? [recentFirst[Math.min(index, recentFirst.length - 1)!]!]
    : recentFirst;
  const shownKey = shown[0]?.id ?? "none";
  const paneClass = rotate
    ? [
        "home-gratitude-rotate-pane",
        slideDir === "next" ? "from-next" : "",
        slideDir === "prev" ? "from-prev" : "",
      ]
        .filter(Boolean)
        .join(" ")
    : undefined;

  const panel = (
    <div className="start-morning-panel notes-box">
      <div className="start-morning-panel-head">
        <h4>{title}</h4>
        {href ? <span className="home-gratitude-open-hint">Open</span> : null}
      </div>
      <div key={shownKey} className={paneClass}>
        <GratitudeNoteList
          entries={shown}
          attachmentsByJournalId={attachmentsByJournalId}
          today={today}
          busy={busy}
          onBusy={setBusy}
          onError={setError}
          onToast={setToast}
          onChanged={refresh}
          mode="cooling"
          hideActions={Boolean(href)}
        />
      </div>
    </div>
  );

  const dots =
    rotate && recentFirst.length > 1 ? (
      <div className="home-gratitude-dots" role="tablist" aria-label="Active gratitudes">
        {recentFirst.map((entry, i) => (
          <button
            key={entry.id}
            type="button"
            role="tab"
            aria-label={`Show gratitude ${i + 1} of ${recentFirst.length}`}
            aria-selected={i === index}
            className={i === index ? "is-active" : undefined}
            onClick={() => {
              setSlideDir(i > index ? "next" : i < index ? "prev" : null);
              setIndex(i);
              setRotateEpoch((n) => n + 1);
            }}
          />
        ))}
      </div>
    ) : null;

  const swipeProps = canSwipe
    ? {
        onPointerDown,
        onPointerUp,
        onPointerCancel,
        "aria-roledescription": "carousel",
      }
    : {};

  if (href) {
    return (
      <div
        className={`start-morning-gratitude expanded home-gratitude-rotate ${className}`.trim()}
        {...swipeProps}
      >
        <Link
          href={href}
          className="home-gratitude-link"
          aria-label="Open Gratitude"
          onClick={(e) => {
            if (suppressClickRef.current) {
              e.preventDefault();
              suppressClickRef.current = false;
            }
          }}
        >
          {panel}
        </Link>
        {dots}
      </div>
    );
  }

  return (
    <div
      className={`start-morning-gratitude expanded ${rotate ? "home-gratitude-rotate" : ""} ${className}`.trim()}
      {...swipeProps}
    >
      {panel}
      {dots}
    </div>
  );
}

function useScrollToTaskHash(ready: boolean) {
  useEffect(() => {
    if (!ready || typeof window === "undefined") return;

    let cancelled = false;
    let flashTimer = 0;
    const retryTimers: number[] = [];

    const scrollToHash = () => {
      if (cancelled) return false;
      const hash = window.location.hash;
      if (!hash.startsWith("#task-")) return false;
      const id = hash.slice(1);
      const el = document.getElementById(id);
      if (!el) return false;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("task-anchor-flash");
      window.clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => el.classList.remove("task-anchor-flash"), 1600);
      return true;
    };

    const attempt = () => {
      if (scrollToHash()) return;
      // Task rows may mount a tick after journal data arrives.
      for (const ms of [50, 150, 400, 900, 1600]) {
        retryTimers.push(window.setTimeout(() => void scrollToHash(), ms));
      }
    };

    const frame = window.requestAnimationFrame(attempt);
    window.addEventListener("hashchange", attempt);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(flashTimer);
      for (const t of retryTimers) window.clearTimeout(t);
      window.removeEventListener("hashchange", attempt);
    };
  }, [ready]);
}

export function StartSection() {
  const {
    signedOut,
    me,
    data,
    busy,
    writeOnRestDay,
    setWriteOnRestDay,
    setBusy,
    setError,
    setToast,
    refresh,
    categories,
  } = useDuskline();
  useScrollToTaskHash(!signedOut && Boolean(data));
  if (signedOut) return <NeedSignIn area="Start" />;
  const today = data?.today ?? me?.todaySgt ?? sgtDateString();
  return (
    <section className="section evening start-page">
      <h3 className="page-title">Start</h3>
      {me?.restDay ? (
        <p className="quiet-status">{me.restMessage || "Quiet day · Singapore"}</p>
      ) : me?.eveningDue ? (
        <p className="quiet-status">After 10:00 pm SGT</p>
      ) : null}

      <ComposeExpand
        className="start-check-in start-task-composer"
        heading="New task"
        buttonLabel="New task"
      >
        {({ close }) =>
          me?.restDay && !writeOnRestDay ? (
            <>
              <h4>New task</h4>
              <div className="cta-row">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setWriteOnRestDay(true)}
                >
                  Write anyway
                </button>
                <button type="button" className="btn-ghost" onClick={close}>
                  Close
                </button>
              </div>
            </>
          ) : (
            <TaskComposer
              heading="New task"
              categories={categories}
              today={today}
              busy={busy}
              onBusy={setBusy}
              onError={setError}
              onToast={setToast}
              onCreated={refresh}
              onSaved={close}
              onCancel={close}
            />
          )
        }
      </ComposeExpand>

      <StartTaskBoxes />
    </section>
  );
}

function useScrollToSettingsHash() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash;
    if (!hash.startsWith("#settings-")) return;
    const id = hash.slice(1);
    const timers: number[] = [];
    const go = () => {
      const el = document.getElementById(id);
      if (!el) return false;
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      return true;
    };
    const frame = window.requestAnimationFrame(() => {
      if (go()) return;
      for (const ms of [80, 250, 600]) {
        timers.push(window.setTimeout(() => void go(), ms));
      }
    });
    return () => {
      window.cancelAnimationFrame(frame);
      for (const t of timers) window.clearTimeout(t);
    };
  }, []);
}

export function SettingsSection() {
  const {
    signedOut,
    categories,
    busy,
    setBusy,
    setError,
    setToast,
    refresh,
    settings,
    data,
  } = useDuskline();

  const w = settings.scoreWeights;
  const g = settings.gratitudeMorningDays;
  useScrollToSettingsHash();

  return (
    <section className="section rules guide-page settings-page">
      <h3 className="page-title">Settings</h3>
      <p className="section-lede">
        Tune categories, scores, and gratitude lasting durations. Other pages are for doing —
        this page holds the knobs and explanations. Times are Asia/Singapore.
      </p>

      <div className="guide-grid">
        <article className="guide-block" id="settings-account">
          <h4>Account &amp; password</h4>
          {signedOut ? (
            <p className="empty quiet">Sign in to manage your password.</p>
          ) : (
            <AccountPassword
              busy={busy}
              onBusy={setBusy}
              onError={setError}
              onToast={setToast}
            />
          )}
        </article>

        <article className="guide-block" id="settings-categories">
          <h4>Categories</h4>
          <ul>
            <li>
              Defaults: Freedom · Work &amp; learn · Relationship · Health · Experience — each with
              its own icon.
            </li>
            <li>Add, edit, or delete categories here. Deleting moves open tasks to another category.</li>
          </ul>
          {signedOut ? (
            <p className="empty quiet">Sign in to manage categories.</p>
          ) : (
            <CategoryManager
              categories={categories}
              busy={busy}
              onBusy={setBusy}
              onError={setError}
              onToast={setToast}
              onRefresh={refresh}
            />
          )}
        </article>

        <article className="guide-block" id="settings-weights">
          <h4>Scores &amp; gratitude duration</h4>
          <ul>
            <li>
              Edit how many points each P level (P0–P3) adds when you complete a journal.
            </li>
            <li>
              Edit how many mornings each gratitude rank (P0–P3) stays in morning light.
            </li>
          </ul>
          {signedOut ? (
            <p className="empty quiet">Sign in to edit scores.</p>
          ) : (
            <SettingsWeights
              settings={data?.settings ?? settings}
              busy={busy}
              onBusy={setBusy}
              onError={setError}
              onToast={setToast}
              onSaved={async () => {
                await refresh();
              }}
            />
          )}
        </article>

        <article className="guide-block">
          <h4>Daily rhythm</h4>
          <ul>
            <li>
              <strong>22:00 SGT weekdays</strong> — Start task composer for new journals; write ranked
              gratitude on <strong>Gratitude</strong>.
            </li>
            <li>
              <strong>07:15 SGT weekdays</strong> — morning light shows active gratitudes still in
              their resurfacing window.
            </li>
            <li>
              <strong>Friday 17:00 SGT</strong> — week review push (browser notification + live
              Home progress summary): completed-task count and gratitude lodged Mon–Fri
              (keep Duskline open or pinned with notifications on).
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Quiet days</h4>
          <ul>
            <li>
              <strong>Weekends</strong> and <strong>Singapore public holidays</strong> pause evening
              and morning prompts.
            </li>
            <li>You can still write — open Start or Gratitude and tap Write anyway.</li>
            <li>The top bar marks Weekend or Singapore public holiday; Home day journal shows chips.</li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Journals on Start</h4>
          <ul>
            <li>
              <strong>Start</strong> holds open journals, backlog, and the full task composer (title,
              category, P level, optional due date and time, repeats, backlog / before work,
              attachments). Completing a recurring task schedules the next occurrence under{" "}
              <strong>Upcoming</strong> with its next due date. Old Evening / Intentions / Backlog
              links redirect here.
            </li>
            <li>
              Start shows four boxes — <strong>Before work</strong>, <strong>Due today</strong>,{" "}
              <strong>Upcoming</strong>, and <strong>Backlog</strong> — plus <strong>Must do</strong>{" "}
              when any exist.
            </li>
            <li>
              <strong>Before work</strong> — set it in the task composer when creating; marked tasks
              group ahead of due today.
            </li>
            <li>
              The circle <strong>Postpone</strong> icon (with edit / delete) moves the task to{" "}
              <strong>Upcoming</strong> with its due date set to tomorrow (SGT), adding a slip. On
              that day it returns to <strong>Due today</strong> (or <strong>Before work</strong> if
              flagged).
            </li>
            <li>
              <strong>Backlog</strong> is only for tasks you tick &ldquo;Save as backlog&rdquo;.
              Date and time are optional, backlog tasks have no slips, and they never move on their
              own — edit one to give it a date and un-tick backlog when you are ready.
            </li>
            <li>
              If a task is due today and still open when the SGT day rolls over, it gains{" "}
              <strong>+1 slip</strong> and stays on Due today. After all 3 slips are used, the next
              miss escalates P one rank: P3 → P2 → P1 → P0 → must do (same as Postpone).
            </li>
            <li>
              Check the box to complete (finished timestamp); uncheck finished rows to reopen.
              Pencil and trash edit or delete any open, backlog, or finished journal.
            </li>
            <li>
              <strong>Recurring</strong>: daily / weekly / monthly from a date you pick. Completing
              one schedules the next occurrence.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Gratitude ranking</h4>
          <ul>
            <li>
              Write one gratitude on the <strong>Gratitude</strong> page and pick a rank. Higher
              ranks stay in morning light longer.
            </li>
            <li>
              Current resurfacing mornings:{" "}
              <strong>P0 = {g.P0}</strong> · <strong>P1 = {g.P1}</strong> ·{" "}
              <strong>P2 = {g.P2}</strong> · <strong>P3 = {g.P3}</strong>. Edit them under Scores
              &amp; gratitude duration.
            </li>
            <li>
              Every saved gratitude appears here in chronological order (newest first), with cooling
              status on each note. After a window ends it also lists under <strong>Finished</strong>.
            </li>
            <li>
              Use the pencil and trash on each gratitude note to edit or delete it (same on Finished
              past cooling).
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Daily score</h4>
          <ul>
            <li>
              The day <strong>starts at 0</strong>. Each completed journal <strong>adds</strong> its
              P-level points — completing one task never jumps the score to 100 unless those points
              alone reach 100.
            </li>
            <li>
              Current points: P0 <strong>{w.P0}</strong> · P1 <strong>{w.P1}</strong> · P2{" "}
              <strong>{w.P2}</strong> · P3 <strong>{w.P3}</strong>. Edit them under Scores. Score is
              capped at 100.
            </li>
            <li>
              Theme bands: <strong>≤60 red</strong> · <strong>61–85 yellow</strong> ·{" "}
              <strong>86–100 green</strong>.
            </li>
            <li>
              Every SGT day is saved on <strong>Home</strong> in the day journal (with work time) as
              you complete or reopen tasks.
            </li>
            <li>
              Home shows only the most recent gratitude (tap opens Gratitude), then the day journal calendar
              with shortened task lists for the selected day, then live <strong>Day / Week</strong>{" "}
              finished progress at the bottom (with <strong>View all history</strong>).
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Work timer</h4>
          <ul>
            <li>Start / pause / resume / stop through the day (SGT calendar day).</li>
            <li>
              Add hours or minutes to today’s total — after you add, the timer keeps counting.
            </li>
            <li>
              Band by total hours: <strong>≤4h green</strong> · <strong>&gt;4h yellow</strong> ·{" "}
              <strong>&gt;6h red</strong>.
            </li>
            <li>
              Daily totals live on <strong>Home</strong> in the day journal beside the score for that
              date.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Finished</h4>
          <ul>
            <li>
              <strong>Finished tasks</strong> group by finished date with <strong>Day</strong> /{" "}
              <strong>Week</strong> / <strong>All</strong> tabs. Uncheck to reopen; edit or delete
              with pencil and trash. Home shows the same Day/Week progress live, with a button to
              view all history.
            </li>
            <li>
              <strong>Past cooling window</strong> lists gratitudes whose morning window has ended —
              edit or delete those notes too.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Cheer ups &amp; Worry corner</h4>
          <ul>
            <li>
              <strong>Cheer ups</strong> — a living list of what you love to do (separate from ranked
              gratitude). Return to it when the day feels heavy.
            </li>
            <li>
              <strong>Worries</strong> — write the worry, things you can do, and what’s out of your
              control as three fields; saved items show as notes with edit and remove.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Attachments &amp; editor</h4>
          <ul>
            <li>
              Start journals, Gratitude, Cheer ups, and Worries (including worry notes) share one
              formatting toolbar: bold, italic, underline, lists, nest/un-nest, font size, text
              color, highlight, clear formatting, picture, table, and code block.
            </li>
            <li>
              Drop, paste, or pick images (JPEG, PNG, WebP, GIF) or files (PDF, plain text) inside
              each journal or gratitude editor — they save with that item.
            </li>
            <li>
              Limits: <strong>1.5 MB</strong> each · up to <strong>5</strong> per journal or
              gratitude.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Sign-in &amp; pages</h4>
          <ul>
            <li>
              Sign in with <strong>email + password</strong> at Sign in, or open through Cursor when
              published as a private app. In Settings you can update a password or create one after a
              Cursor / passkey sign-in.
            </li>
            <li>
              Menu pages: Home · Start · Gratitude · Cheer ups · Worries · Work time · Finished ·
              Settings.
            </li>
            <li>
              On phones, the hamburger sits on the right — open it for your login info, sign
              in/out, and page links.
            </li>
          </ul>
        </article>
      </div>
    </section>
  );
}

/** @deprecated Prefer SettingsSection */
export const GuideSection = SettingsSection;
