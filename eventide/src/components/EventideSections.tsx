"use client";

import Link from "next/link";
import { isBlankHtml, plainTextFromHtml } from "@/lib/rich-text";
import { AttachmentsPanel } from "./AttachmentsPanel";
import { CategoryIcon } from "./CategoryIcon";
import { CategoryPicker } from "./CategoryPicker";
import { CheerUps } from "./CheerUps";
import { ManagePanel } from "./ManagePanel";
import { RichText } from "./RichText";
import { RichTextEditor } from "./RichTextEditor";
import { WorkTimer } from "./WorkTimer";
import { WorryCorner } from "./WorryCorner";
import {
  newIntention,
  TASK_SEVERITIES,
  useEventide,
} from "./EventideProvider";
import {
  AttachmentThumbnails,
  dateLabel,
  DayMarkBadge,
  severityClass,
  SeverityPicker,
  TaskCompleteToggle,
  TaskList,
} from "./eventide-ui";
import { formatSgtTimestamp } from "@/lib/format";
import { GRATITUDE_MORNING_DAYS, GRATITUDE_SEVERITIES } from "@/lib/gratitude";
import { dayMarkForDate } from "@/lib/sg-calendar";
import type { GratitudeSeverity, Severity } from "@/lib/types";

function NeedSignIn() {
  return (
    <section className="section">
      <h3>Sign in to continue</h3>
      <p className="section-lede">
        Create an account with email and password, or open Eventide through Cursor when publishing as
        a private app.
      </p>
      <div className="cta-row">
        <Link className="btn-primary" href="/signin">
          Sign in
        </Link>
      </div>
    </section>
  );
}

export function HomeSection() {
  const { me, signedOut, liveScore } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="hero">
      <h2 className="hero-title">Close the day bright. Aim tomorrow lighter. Keep what made you smile.</h2>
      <p className="hero-lede">
        {me?.restDay
          ? "Today is a quiet day in Singapore — no check-in prompts. Open Start only if you want to write."
          : "Start gathers open journals and tonight’s check-in — Freedom, Work & learn, Relationship, Health, Experience. Ranked gratitude lives on Gratitude."}
      </p>
      <p className="section-lede">
        Today’s score starts at <strong>0</strong> and rises as you complete weighted journals
        (currently {liveScore.score}).
      </p>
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
        <Link className="btn-ghost" href="/manage">
          Manage
        </Link>
      </div>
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
      <p className="section-lede">
        Postpone slides one day and opens backlog capture for that category. After three slips,
        severity climbs — then must do.
      </p>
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
        <p className="empty">No scheduled journals yet — add them in the check-in below.</p>
      )}
    </div>
  );
}

function BacklogBlock() {
  const { busy, backlog, taskAction, categoryLabels, categoryIcons } = useEventide();
  return (
    <div className="start-backlog">
      <h4>Backlog</h4>
      <p className="section-lede">
        Filled when you postpone. Promote items to today’s must from the postpone panel, or keep
        them waiting here.
      </p>
      {backlog.length === 0 ? (
        <p className="empty">Backlog is empty. Postpone a task to start capturing category ideas.</p>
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
                  <p className="task-meta">
                    <span className="category-inline">
                      <CategoryIcon icon={categoryIcons[task.kind]} slug={task.kind} />
                      {categoryLabels[task.kind] ?? task.kind}
                    </span>{" "}
                    · backlog · created {formatSgtTimestamp(task.created_at)} SGT
                  </p>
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
    activeGratitudes,
  } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section gratitude-page">
      <h3>Gratitude</h3>
      <p className="section-lede">
        Write one ranked gratitude here. Active items resurface in the morning light window below
        (P0 · 28 · P1 · 21 · P2 · 14 · P3 · 7 · P4 · 1).
      </p>

      <div className="gratitude-compose">
        <h4>Write tonight</h4>
        <p className="section-lede">
          Pick a rank — higher ranks stay in morning light longer. Attachments save with this item.
        </p>
        {me?.restDay && !writeOnRestDay ? (
          <div className="cta-row">
            <button type="button" className="btn-secondary" onClick={() => setWriteOnRestDay(true)}>
              Write anyway
            </button>
          </div>
        ) : (
          <div className="field editor-card gratitude-editor">
            <span className="editor-label">
              One thing I am grateful for · mornings {GRATITUDE_MORNING_DAYS[gratitudeSeverity]}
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
                  ? (data.attachmentsByJournalId?.[data.todayEntry.id] ?? [])
                  : []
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

      <div className="gratitude-morning">
        <h4>Morning light · active</h4>
        <p className="section-lede">
          Starting the morning after you write — until each rank window ends.
        </p>
        {activeGratitudes.length === 0 ? (
          <p className="empty">No gratitudes in an active morning window yet.</p>
        ) : (
          <ul className="gratitude-list">
            {activeGratitudes.map((entry) => (
              <li key={entry.id}>
                <div className="gratitude-meta">
                  <span className={severityClass(entry.gratitude_severity)}>
                    {entry.gratitude_severity}
                  </span>
                  <time dateTime={String(entry.entry_date).slice(0, 10)}>
                    {dateLabel(entry.entry_date)}
                  </time>
                  <span className="gratitude-window">
                    {entry.mornings_remaining} morning
                    {entry.mornings_remaining === 1 ? "" : "s"} left · through{" "}
                    {dateLabel(entry.expires_on)}
                  </span>
                </div>
                <RichText html={entry.gratitude_text} />
                <AttachmentThumbnails items={data?.attachmentsByJournalId?.[entry.id] ?? []} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function CheerUpsSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return <CheerUps busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function WorriesSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return <WorryCorner busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function WorkTimeSection() {
  const { signedOut, busy, setBusy, setError, setToast } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return <WorkTimer busy={busy} onBusy={setBusy} onError={setError} onToast={setToast} />;
}

export function ScoresSection() {
  const { signedOut, data } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section">
      <h3>Score journal</h3>
      <p className="section-lede">
        Every SGT day keeps a lasting score row. The day starts at 0 and updates as you complete or
        reopen tasks; past days stay in history.
      </p>
      {(data?.scoreHistory ?? []).length === 0 ? (
        <p className="empty">No scores recorded yet — check a task or open Eventide to stamp today.</p>
      ) : (
        <ul className="score-history">
          {(data?.scoreHistory ?? []).map((row) => {
            const mark = dayMarkForDate(String(row.score_date).slice(0, 10));
            return (
              <li key={row.id} className={`score-history-row band-${row.band}`}>
                <div className="score-history-main">
                  <time dateTime={row.score_date}>{dateLabel(row.score_date)}</time>
                  {mark ? <DayMarkBadge mark={mark} compact /> : null}
                  <span className={`score-history-band band-${row.band}`}>{row.band}</span>
                </div>
                <strong className="score-history-value">{row.score}</strong>
                <p className="task-meta">
                  {row.completed_count} done · {row.open_count} open · {row.earned}/{row.possible}{" "}
                  pts · updated {formatSgtTimestamp(row.updated_at)} SGT
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function FinishedSection() {
  const { signedOut, busy, finished, taskAction, categoryLabels, categoryIcons } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section">
      <h3>Finished</h3>
      <p className="section-lede">
        Each task keeps the SGT timestamp when you created it and when you marked it done.
      </p>
      {finished.length === 0 ? (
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
                  <p className="task-meta">
                    <span className="category-inline">
                      <CategoryIcon icon={categoryIcons[task.kind]} slug={task.kind} />
                      {categoryLabels[task.kind] ?? task.kind}
                    </span>{" "}
                    · created {formatSgtTimestamp(task.created_at)} SGT · finished{" "}
                    {formatSgtTimestamp(task.finished_at)} SGT
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ManageSection() {
  const {
    signedOut,
    categories,
    data,
    finished,
    gratitudes,
    me,
    busy,
    setBusy,
    setError,
    setToast,
    refresh,
  } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <ManagePanel
      categories={categories}
      tasks={data?.tasks ?? []}
      finished={finished}
      gratitudes={gratitudes}
      today={data?.today ?? me?.todaySgt ?? ""}
      attachmentsByJournalId={data?.attachmentsByJournalId}
      attachmentsByTaskId={data?.attachmentsByTaskId}
      busy={busy}
      onBusy={setBusy}
      onError={setError}
      onToast={setToast}
      onRefresh={refresh}
    />
  );
}

export function StartSection() {
  const {
    signedOut,
    me,
    busy,
    intentions,
    setIntentions,
    writeOnRestDay,
    setWriteOnRestDay,
    savingKey,
    setBusy,
    setError,
    setToast,
    saveIntention,
    categories,
    categoryLabels,
    categorySlugs,
  } = useEventide();
  if (signedOut) return <NeedSignIn />;
  return (
    <section className="section evening start-page">
      <h3>Start</h3>
      <p className="section-lede">
        {me?.restDay
          ? me.restMessage || "Quiet day — no prompts. You can still write if you want."
          : me?.eveningDue
            ? "It is after 10:00 pm SGT — review open journals, then save each new journal on its own. Ranked gratitude is on Gratitude."
            : "Review open journals and backlog, then add new ones below. Ranked gratitude lives on the Gratitude page."}
      </p>

      <OpenIntentionsBlock />
      <BacklogBlock />

      <div className="start-check-in">
        <h4>Check-in</h4>
        <p className="section-lede">
          Write tonight&apos;s journals. Each card saves on its own. For gratitude, open{" "}
          <Link href="/gratitude">Gratitude</Link>.
        </p>

        {me?.restDay && !writeOnRestDay ? (
          <div className="cta-row">
            <button type="button" className="btn-secondary" onClick={() => setWriteOnRestDay(true)}>
              Write anyway
            </button>
          </div>
        ) : (
          <div className="evening-form">
            {intentions.map((item, index) => (
              <div className="field intention-row editor-card" key={item.key}>
                <div className="intention-head">
                  <span>Journal {index + 1}</span>
                  {intentions.length > 1 && (
                    <button
                      type="button"
                      className="linkish"
                      onClick={() => {
                        for (const p of item.pendingAttachments) {
                          if (p.previewUrl) URL.revokeObjectURL(p.previewUrl);
                        }
                        setIntentions(intentions.filter((i) => i.key !== item.key));
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <CategoryPicker
                  categories={categories}
                  value={
                    categorySlugs.includes(item.category) ? item.category : categorySlugs[0] ?? ""
                  }
                  disabled={busy}
                  onChange={(slug) =>
                    setIntentions(
                      intentions.map((i) =>
                        i.key === item.key ? { ...i, category: slug as typeof i.category } : i,
                      ),
                    )
                  }
                />
                <RichTextEditor
                  value={item.title}
                  disabled={busy}
                  placeholder={`One thing for ${(categoryLabels[item.category] ?? item.category).toLowerCase()}…`}
                  ariaLabel={`Journal ${index + 1}`}
                  onChange={(html) =>
                    setIntentions(
                      intentions.map((i) =>
                        i.key === item.key ? { ...i, title: html } : i,
                      ),
                    )
                  }
                />
                <SeverityPicker
                  value={item.severity}
                  options={TASK_SEVERITIES}
                  onChange={(s) =>
                    setIntentions(
                      intentions.map((i) =>
                        i.key === item.key ? { ...i, severity: s as Severity } : i,
                      ),
                    )
                  }
                />
                <AttachmentsPanel
                  embedded
                  compact
                  pending={item.pendingAttachments}
                  onPendingChange={(files) =>
                    setIntentions(
                      intentions.map((i) =>
                        i.key === item.key ? { ...i, pendingAttachments: files } : i,
                      ),
                    )
                  }
                  busy={busy}
                  onBusy={setBusy}
                  onError={setError}
                  onToast={setToast}
                />
                <button
                  type="button"
                  className="btn-primary"
                  disabled={busy || isBlankHtml(item.title)}
                  onClick={() => void saveIntention(item.key)}
                >
                  {savingKey === item.key ? "Saving…" : "Save this journal"}
                </button>
              </div>
            ))}

            <button
              type="button"
              className="btn-secondary"
              onClick={() =>
                setIntentions([...intentions, newIntention(categorySlugs[0] ?? "work_learn")])
              }
            >
              Add another journal
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

export function GuideSection() {
  return (
    <section className="section rules guide-page">
      <h3>Guide</h3>
      <p className="section-lede">
        Everything runs on Asia/Singapore time. Use the menu to open each area; this page explains
        what each one does.
      </p>

      <div className="guide-grid">
        <article className="guide-block">
          <h4>Daily rhythm</h4>
          <ul>
            <li>
              <strong>22:00 SGT weekdays</strong> — Start check-in for journals; write ranked
              gratitude on the <strong>Gratitude</strong> page.
            </li>
            <li>
              <strong>07:15 SGT weekdays</strong> — morning light shows active gratitudes still in
              their resurfacing window.
            </li>
            <li>
              <strong>Friday 17:00 SGT</strong> — week review push: completed-task count and
              gratitude lodged Mon–Fri (keep Eventide open or pinned with notifications on).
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
            <li>You can still write — open Start and tap Write anyway.</li>
            <li>The top bar marks Weekend or Singapore public holiday; Score journal shows chips.</li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Categories &amp; Manage</h4>
          <ul>
            <li>
              Defaults: Freedom · Work &amp; learn · Relationship · Health · Experience.
            </li>
            <li>
              In <strong>Manage</strong>, add / edit / delete categories, tasks, and gratitude
              anytime.
            </li>
            <li>Deleting a category moves its tasks to another category you pick.</li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Journals on Start</h4>
          <ul>
            <li>
              Open journals, backlog, and tonight&apos;s check-in share the <strong>Start</strong>{" "}
              page (old Evening / Intentions / Backlog links redirect here).
            </li>
            <li>
              Open journals group as <strong>Must do</strong>, <strong>Before work</strong>,{" "}
              <strong>Due today</strong>, then <strong>Upcoming</strong>.
            </li>
            <li>
              <strong>Before work</strong> — mark tasks you want done before the workday starts.
            </li>
            <li>
              <strong>Postpone</strong> slides due date +1 day and opens backlog capture for that
              category. Eventide recommends other backlog items there as today’s must.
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
              Write one gratitude on the <strong>Gratitude</strong> page and pick a rank.
            </li>
            <li>
              Resurfacing mornings after you write:{" "}
              <strong>P0 = 28</strong> · <strong>P1 = 21</strong> · <strong>P2 = 14</strong> ·{" "}
              <strong>P3 = 7</strong> · <strong>P4 = 1</strong>.
            </li>
            <li>
              Active items appear on the same page under <strong>Morning light</strong> until the
              window ends.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Daily score</h4>
          <ul>
            <li>
              The day <strong>starts at 0</strong>. Score rises as you complete weighted journals.
            </li>
            <li>
              Weights: must-do <strong>10</strong> · P0 <strong>8</strong> · P1 <strong>5</strong> ·
              P2 <strong>3</strong> · P3 <strong>1</strong>.
            </li>
            <li>
              Theme bands: <strong>≤60 red</strong> · <strong>61–85 yellow</strong> ·{" "}
              <strong>86–100 green</strong>.
            </li>
            <li>
              Every SGT day is saved in <strong>Scores</strong> and kept in history.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Work timer</h4>
          <ul>
            <li>Start / pause / resume / stop through the day (SGT calendar day).</li>
            <li>
              Band by total hours: <strong>≤4h green</strong> · <strong>&gt;4h yellow</strong> ·{" "}
              <strong>&gt;6h red</strong>.
            </li>
            <li>Each day is journaled under Work time.</li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Cheer ups &amp; Worry corner</h4>
          <ul>
            <li>
              <strong>Cheer ups</strong> — a living list of what you love to do, with an optional
              why (separate from ranked gratitude).
            </li>
            <li>
              <strong>Worries</strong> — write each worry, then add things you can do and things out
              of your control.
            </li>
          </ul>
        </article>

        <article className="guide-block">
          <h4>Attachments</h4>
          <ul>
            <li>
              Journal and gratitude editors use the same formatting toolbar as OwnLab notes:
              bold, italic, underline, lists, nest/un-nest, font size, text color, highlight,
              clear formatting, picture, table, and code block.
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
              Menu pages: Home · Start · Gratitude · Cheer ups · Worries · Work time · Scores ·
              Finished · Manage · Guide.
            </li>
            <li>On phones, open the hamburger to jump between pages.</li>
          </ul>
        </article>
      </div>
    </section>
  );
}
