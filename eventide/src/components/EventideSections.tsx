"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { isBlankHtml, plainTextFromHtml } from "@/lib/rich-text";
import { AttachmentsPanel, EMPTY_ATTACHMENTS } from "./AttachmentsPanel";
import { CategoryIcon } from "./CategoryIcon";
import { CategoryManager } from "./CategoryManager";
import { CheerUps } from "./CheerUps";
import { DayJournal } from "./DayJournal";
import { RichText } from "./RichText";
import { RichTextEditor } from "./RichTextEditor";
import { TaskComposer } from "./TaskComposer";
import { WorkTimer } from "./WorkTimer";
import { WorryCorner } from "./WorryCorner";
import { useEventide } from "./EventideProvider";
import {
  AttachmentThumbnails,
  dateLabel,
  severityClass,
  SeverityPicker,
  TaskCompleteToggle,
  TaskList,
} from "./eventide-ui";
import type { AttachmentMeta } from "@/lib/attachments";
import { formatDueWhen, formatSgtTimestamp } from "@/lib/format";
import { GRATITUDE_SEVERITIES, type ActiveGratitude } from "@/lib/gratitude";
import { partitionTodayTomorrow } from "@/lib/home-tasks";
import { sgtDateString } from "@/lib/time";
import type { GratitudeSeverity } from "@/lib/types";
import { HomeWeeklyReport } from "./HomeWeeklyReport";
import { SettingsWeights } from "./SettingsWeights";

function NeedSignIn({ area }: { area: string }) {
  return (
    <section className="section">
      <h3>{area}</h3>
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
  const {
    me,
    signedOut,
    busy,
    data,
    taskAction,
    categoryLabels,
    categoryIcons,
    finished,
    coolingGratitudes,
  } = useEventide();

  if (signedOut) {
    return (
      <section className="hero">
        <h2 className="hero-title">
          Close the day bright. Aim tomorrow lighter. Keep what made you smile.
        </h2>
        <div className="cta-row">
          <Link className="btn-primary" href="/signin">
            Sign in
          </Link>
          <Link className="btn-secondary" href="/settings">
            Settings
          </Link>
        </div>
      </section>
    );
  }

  const today = data?.today ?? sgtDateString();
  const openIncludingBacklog = data?.tasks ?? [];
  const { todayTasks, tomorrowTasks } = partitionTodayTomorrow(openIncludingBacklog, today);

  return (
    <section className="section home-board" id="home">
      <div className="home-board-head">
        <h3>Home</h3>
        {me?.restDay ? (
          <p className="quiet-status">{me.restMessage || "Quiet day · Singapore"}</p>
        ) : null}
        <div className="cta-row">
          {me?.restDay ? (
            <Link className="btn-ghost" href="/start">
              Write anyway
            </Link>
          ) : (
            <Link className="btn-primary" href="/start">
              Start
            </Link>
          )}
          <Link className="btn-secondary" href="/settings">
            Settings
          </Link>
        </div>
      </div>

      <HomeWeeklyReport />

      <CollapsibleGratitudePreview
        className="home-gratitude-preview"
        entries={coolingGratitudes}
        kicker="Gratitude"
        expandedTitle="Cooling window"
        emptyPreview="A gratitude still in the cooling window"
        moreSingular="more still cooling"
        morePlural="more still cooling"
        openHint="Tap to see all gratitudes in the cooling window"
        today={today}
        attachmentsByJournalId={data?.attachmentsByJournalId}
      />

      <div className="home-agenda notes-box">
        <h4>Today</h4>
        {todayTasks.length === 0 ? (
          <p className="empty">Nothing due today.</p>
        ) : (
          <TaskList
            tasks={todayTasks}
            busy={busy}
            onAction={taskAction}
            labels={categoryLabels}
            icons={categoryIcons}
            attachmentsByTaskId={data?.attachmentsByTaskId}
          />
        )}

        <h4>Tomorrow</h4>
        {tomorrowTasks.length === 0 ? (
          <p className="empty">Nothing due tomorrow.</p>
        ) : (
          <TaskList
            tasks={tomorrowTasks}
            busy={busy}
            onAction={taskAction}
            labels={categoryLabels}
            icons={categoryIcons}
            attachmentsByTaskId={data?.attachmentsByTaskId}
          />
        )}
      </div>

      <DayJournal
        embedded
        scoreHistory={data?.scoreHistory ?? []}
        openTasks={openIncludingBacklog}
        finishedTasks={finished}
      />
    </section>
  );
}

function OpenIntentionsBlock() {
  const {
    busy,
    mustDos,
    beforeWork,
    dueToday,
    upcoming,
    openTasks,
    taskAction,
    categoryLabels,
    categoryIcons,
    data,
  } = useEventide();
  return (
    <div className="start-open-intentions">
      <h4>Open journals</h4>
      {mustDos.length > 0 && (
        <div className="task-group">
          <h4>Must do</h4>
          <TaskList
            tasks={mustDos}
            busy={busy}
            onAction={taskAction}
            labels={categoryLabels}
            icons={categoryIcons}
            attachmentsByTaskId={data?.attachmentsByTaskId}
          />
        </div>
      )}
      {beforeWork.length > 0 && (
        <div className="task-group">
          <h4>Before work</h4>
          <TaskList
            tasks={beforeWork}
            busy={busy}
            onAction={taskAction}
            labels={categoryLabels}
            icons={categoryIcons}
            attachmentsByTaskId={data?.attachmentsByTaskId}
          />
        </div>
      )}
      {dueToday.length > 0 && (
        <div className="task-group">
          <h4>Due today</h4>
          <TaskList
            tasks={dueToday}
            busy={busy}
            onAction={taskAction}
            labels={categoryLabels}
            icons={categoryIcons}
            attachmentsByTaskId={data?.attachmentsByTaskId}
          />
        </div>
      )}
      {upcoming.length > 0 && (
        <div className="task-group">
          <h4>Upcoming</h4>
          <TaskList
            tasks={upcoming}
            busy={busy}
            onAction={taskAction}
            labels={categoryLabels}
            icons={categoryIcons}
            attachmentsByTaskId={data?.attachmentsByTaskId}
          />
        </div>
      )}
      {openTasks.length === 0 && (
        <p className="empty">No scheduled journals yet.</p>
      )}
    </div>
  );
}

function BacklogBlock() {
  const { busy, backlog, taskAction, categoryLabels, categoryIcons } = useEventide();
  return (
    <div className="start-backlog">
      <h4>Backlog</h4>
      {backlog.length === 0 ? (
        <p className="empty">Backlog is empty.</p>
      ) : (
        <ul className="task-list">
          {backlog.map((task) => (
            <li key={task.id} className="task">
              <div className="task-main">
                <TaskCompleteToggle
                  checked={false}
                  disabled={busy}
                  label={`Mark ${plainTextFromHtml(task.title)} complete`}
                  onToggle={() => void taskAction(task.id, "complete")}
                />
                <span className={severityClass(task.severity)}>{task.severity}</span>
                <div>
                  <RichText html={task.title} className="task-title" as="div" />
                  <ul className="task-meta">
                    <li>
                      <span className="category-inline">
                        <CategoryIcon icon={categoryIcons[task.kind]} slug={task.kind} />
                        {categoryLabels[task.kind] ?? task.kind}
                      </span>
                    </li>
                    <li>backlog</li>
                    <li>due {formatDueWhen(task.due_date, task.due_time)}</li>
                    <li>created {formatSgtTimestamp(task.created_at)} SGT</li>
                  </ul>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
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
    coolingGratitudes,
    settings,
  } = useEventide();
  if (signedOut) return <NeedSignIn area="Gratitude" />;
  const today = data?.today ?? "";
  return (
    <section className="section gratitude-page">
      <h3>Gratitude</h3>

      <div className="compose-box gratitude-compose">
        <h4>Write tonight</h4>
        {me?.restDay && !writeOnRestDay ? (
          <div className="cta-row">
            <button type="button" className="btn-secondary" onClick={() => setWriteOnRestDay(true)}>
              Write anyway
            </button>
          </div>
        ) : (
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
              journalEntryId={data?.todayEntry?.id ?? null}
              attachments={
                data?.todayEntry?.id
                  ? (data.attachmentsByJournalId?.[data.todayEntry.id] ?? EMPTY_ATTACHMENTS)
                  : EMPTY_ATTACHMENTS
              }
              pending={gratitudePending}
              onPendingChange={setGratitudePending}
              immediate={Boolean(data?.todayEntry?.id)}
              busy={busy}
              onBusy={setBusy}
              onError={setError}
              onToast={setToast}
              onChanged={() => void refresh()}
            />
            <button
              type="button"
              className="btn-primary"
              disabled={busy || isBlankHtml(gratitudeText)}
              onClick={() => void saveGratitudeItem()}
            >
              {savingKey === "gratitude" ? "Saving…" : "Save this gratitude"}
            </button>
          </div>
        )}
      </div>

      <div className="notes-box gratitude-morning">
        <h4>Cooling window</h4>
        {coolingGratitudes.length === 0 ? (
          <p className="empty">No saved gratitudes in the cooling window yet.</p>
        ) : (
          <ActiveGratitudeItems
            entries={sortActiveByRecent(coolingGratitudes)}
            attachmentsByJournalId={data?.attachmentsByJournalId}
            today={today}
          />
        )}
      </div>
    </section>
  );
}

export function CheerUpsSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
  if (signedOut) return <NeedSignIn area="Cheer ups" />;
  return <CheerUps busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function WorriesSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
  if (signedOut) return <NeedSignIn area="Worries" />;
  return <WorryCorner busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function WorkTimeSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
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
    finished,
    expiredGratitudes,
    taskAction,
    categoryLabels,
    categoryIcons,
    data,
  } = useEventide();
  if (signedOut) return <NeedSignIn area="Finished" />;
  const emptyTasks = finished.length === 0;
  const emptyGratitudes = expiredGratitudes.length === 0;
  return (
    <section className="section">
      <h3>Finished</h3>

      <div className="notes-box">
        <h4>Finished tasks</h4>
        {emptyTasks ? (
          <p className="empty">Nothing finished yet — check a task to stamp the finish time.</p>
        ) : (
          <ul className="task-list">
            {finished.map((task) => (
              <li key={task.id} className="task finished-task">
                <div className="task-main">
                  <TaskCompleteToggle
                    checked
                    disabled={busy}
                    label={`Reopen ${plainTextFromHtml(task.title)}`}
                    onToggle={() => void taskAction(task.id, "reopen")}
                  />
                  <span className={severityClass(task.severity)}>DONE</span>
                  <div>
                    <RichText html={task.title} className="task-title" as="div" />
                    <ul className="task-meta">
                      <li>
                        <span className="category-inline">
                          <CategoryIcon icon={categoryIcons[task.kind]} slug={task.kind} />
                          {categoryLabels[task.kind] ?? task.kind}
                        </span>
                      </li>
                      <li>created {formatSgtTimestamp(task.created_at)} SGT</li>
                      <li>finished {formatSgtTimestamp(task.finished_at)} SGT</li>
                    </ul>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="notes-box">
        <h4>Past cooling window</h4>
        {emptyGratitudes ? (
          <p className="empty">No gratitudes have left the cooling window yet.</p>
        ) : (
          <ul className="gratitude-list">
            {expiredGratitudes.map((entry) => (
              <li key={entry.id}>
                <div className="gratitude-meta">
                  <span className={severityClass(entry.gratitude_severity)}>
                    {entry.gratitude_severity}
                  </span>
                  <time dateTime={String(entry.entry_date).slice(0, 10)}>
                    {dateLabel(entry.entry_date)}
                  </time>
                  <span className="gratitude-window">
                    Cooled through {dateLabel(entry.expires_on)}
                  </span>
                </div>
                <RichText html={entry.gratitude_text} />
                <AttachmentThumbnails
                  items={data?.attachmentsByJournalId?.[entry.id] ?? []}
                />
              </li>
            ))}
          </ul>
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

function ActiveGratitudeItems({
  entries,
  attachmentsByJournalId,
  today = "",
}: {
  entries: ActiveGratitude[];
  attachmentsByJournalId?: Record<string, AttachmentMeta[]>;
  today?: string;
}) {
  return (
    <ul className="gratitude-list">
      {entries.map((entry) => {
        const isTonight = today && String(entry.entry_date).slice(0, 10) === today;
        return (
          <li key={entry.id}>
            <div className="gratitude-meta">
              <span className={severityClass(entry.gratitude_severity)}>
                {entry.gratitude_severity}
              </span>
              <time dateTime={String(entry.entry_date).slice(0, 10)}>
                {dateLabel(entry.entry_date)}
                {isTonight ? " · tonight" : ""}
              </time>
              <span className="gratitude-window">
                {isTonight
                  ? `Starts tomorrow · ${entry.mornings_remaining} morning${entry.mornings_remaining === 1 ? "" : "s"}`
                  : `${entry.mornings_remaining} morning${entry.mornings_remaining === 1 ? "" : "s"} left · through ${dateLabel(entry.expires_on)}`}
              </span>
            </div>
            <RichText html={entry.gratitude_text} />
            <AttachmentThumbnails items={attachmentsByJournalId?.[entry.id] ?? []} />
          </li>
        );
      })}
    </ul>
  );
}

function CollapsibleGratitudePreview({
  entries,
  kicker,
  expandedTitle,
  emptyPreview,
  moreSingular,
  morePlural,
  openHint,
  today = "",
  attachmentsByJournalId,
  className = "",
}: {
  entries: ActiveGratitude[];
  kicker: string;
  expandedTitle: string;
  emptyPreview: string;
  moreSingular: string;
  morePlural: string;
  openHint: string;
  today?: string;
  attachmentsByJournalId?: Record<string, AttachmentMeta[]>;
  className?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const recentFirst = useMemo(() => sortActiveByRecent(entries), [entries]);
  const latest = recentFirst[0];
  if (!latest) return null;

  const preview = plainTextFromHtml(latest.gratitude_text).trim();
  const moreCount = Math.max(0, recentFirst.length - 1);

  return (
    <div
      className={`start-morning-gratitude ${className} ${expanded ? "expanded" : "collapsed"}`.trim()}
    >
      {!expanded ? (
        <button
          type="button"
          className="start-morning-preview"
          aria-expanded={false}
          onClick={() => setExpanded(true)}
        >
          <div className="start-morning-preview-head">
            <span className="start-morning-kicker">{kicker}</span>
            <span className={severityClass(latest.gratitude_severity)}>{latest.gratitude_severity}</span>
            <time dateTime={String(latest.entry_date).slice(0, 10)}>
              {dateLabel(latest.entry_date)}
            </time>
            <span className="start-morning-expand-hint" aria-hidden="true">
              Expand
            </span>
          </div>
          <p className="start-morning-preview-text">{preview || emptyPreview}</p>
          {moreCount > 0 ? (
            <p className="start-morning-more">
              +{moreCount} {moreCount === 1 ? moreSingular : morePlural}
            </p>
          ) : (
            <p className="start-morning-more">{openHint}</p>
          )}
        </button>
      ) : (
        <div className="start-morning-panel notes-box">
          <div className="start-morning-panel-head">
            <h4>{expandedTitle}</h4>
            <button
              type="button"
              className="btn-ghost start-morning-collapse"
              aria-expanded={true}
              onClick={() => setExpanded(false)}
            >
              Collapse
            </button>
          </div>
          <ActiveGratitudeItems
            entries={recentFirst}
            attachmentsByJournalId={attachmentsByJournalId}
            today={today}
          />
        </div>
      )}
    </div>
  );
}

function StartMorningGratitude() {
  const { activeGratitudes, data } = useEventide();
  return (
    <CollapsibleGratitudePreview
      entries={activeGratitudes}
      kicker="Morning light"
      expandedTitle="Morning light · active"
      emptyPreview="A gratitude still in morning light"
      moreSingular="more still relevant"
      morePlural="more still relevant"
      openHint="Tap to open the active gratitude journal"
      attachmentsByJournalId={data?.attachmentsByJournalId}
    />
  );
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
  } = useEventide();
  if (signedOut) return <NeedSignIn area="Start" />;
  const today = data?.today ?? me?.todaySgt ?? sgtDateString();
  return (
    <section className="section evening start-page">
      <h3>Start</h3>
      {me?.restDay ? (
        <p className="quiet-status">{me.restMessage || "Quiet day · Singapore"}</p>
      ) : me?.eveningDue ? (
        <p className="quiet-status">After 10:00 pm SGT</p>
      ) : null}

      <StartMorningGratitude />

      <div className="compose-box start-check-in start-task-composer">
        {me?.restDay && !writeOnRestDay ? (
          <>
            <h4>New task</h4>
            <div className="cta-row">
              <button type="button" className="btn-secondary" onClick={() => setWriteOnRestDay(true)}>
                Write anyway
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
          />
        )}
      </div>

      <div className="notes-box">
        <OpenIntentionsBlock />
        <BacklogBlock />
      </div>
    </section>
  );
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
  } = useEventide();

  const w = settings.scoreWeights;
  const g = settings.gratitudeMorningDays;

  return (
    <section className="section rules guide-page settings-page">
      <h3>Settings</h3>
      <p className="section-lede">
        Tune categories, scores, and gratitude lasting durations. Other pages are for doing —
        this page holds the knobs and explanations. Times are Asia/Singapore.
      </p>

      <div className="guide-grid">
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
              Edit how many points each P level (and must-do) adds when you complete a journal.
            </li>
            <li>
              Edit how many mornings each gratitude rank stays in morning light.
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
              <strong>Friday 17:00 SGT</strong> — week review push (browser notification + Home
              card you can dismiss with ×): completed-task count and gratitude lodged Mon–Fri
              (keep Eventide open or pinned with notifications on).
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
              category, P level, due date, repeats, backlog / before work, attachments). Old Evening /
              Intentions / Backlog links redirect here.
            </li>
            <li>
              Open journals group as <strong>Must do</strong>, <strong>Before work</strong>,{" "}
              <strong>Due today</strong>, then <strong>Upcoming</strong>.
            </li>
            <li>
              <strong>Before work</strong> — set it in the task composer when creating; marked tasks
              group ahead of due today.
            </li>
            <li>
              <strong>Postpone +1 day</strong> moves the task to backlog with due date set to
              tomorrow (SGT). No follow-up edit panel.
            </li>
            <li>
              After three postpones, severity climbs: P3 → P2 → P1 → P0 → must do.
            </li>
            <li>
              Check the box to complete (finished timestamp); uncheck finished rows to reopen.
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
              <strong>P2 = {g.P2}</strong> · <strong>P3 = {g.P3}</strong> ·{" "}
              <strong>P4 = {g.P4}</strong>. Edit them under Scores &amp; gratitude duration.
            </li>
            <li>
              All saved gratitudes still in the <strong>cooling window</strong> appear on this page
              (including tonight). After the window ends they move to <strong>Finished</strong>.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Daily score</h4>
          <ul>
            <li>
              The day <strong>starts at 0</strong>. Each completed journal <strong>adds</strong> its
              must-do / P-level points — completing one task never jumps the score to 100 unless those
              points alone reach 100.
            </li>
            <li>
              Current points: must-do <strong>{w.must_do}</strong> · P0 <strong>{w.P0}</strong> · P1{" "}
              <strong>{w.P1}</strong> · P2 <strong>{w.P2}</strong> · P3 <strong>{w.P3}</strong>. Edit
              them under Scores. Score is capped at 100.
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
              Home opens with the Friday <strong>week review</strong> (dismiss with ×), then the most
              recent gratitude still cooling (tap to expand the full cooling window), then today’s
              and tomorrow’s tasks, then the calendar — tap a date for that day’s score, work time,
              and tasks.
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
              <strong>Finished tasks</strong> lists completed journals with created and finished SGT
              timestamps. Uncheck a row to reopen it.
            </li>
            <li>
              <strong>Past cooling window</strong> lists gratitudes whose morning window has ended.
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
              published as a private app.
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
