"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { AttachmentMeta } from "@/lib/attachments";
import {
  filterFinishedByRange,
  finishedGroupsByDate,
  type FinishedRange,
} from "@/lib/home-tasks";
import { sgtDateString } from "@/lib/time";
import type { CategoryRow, Task } from "@/lib/types";
import { dateLabel } from "./duskline-ui";
import { TaskList } from "./TaskList";

type ListProps = {
  busy: boolean;
  onAction: (
    id: string,
    action: "postpone" | "complete" | "reopen" | "toggle_before_work",
  ) => void | boolean | Promise<void | boolean>;
  labels: Record<string, string>;
  icons?: Record<string, string>;
  attachmentsByTaskId?: Record<string, AttachmentMeta[]>;
  categories: CategoryRow[];
  today: string;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
  onChanged: () => Promise<void>;
};

type Props = {
  finished: Task[];
  listProps: ListProps;
  ranges?: FinishedRange[];
  defaultRange?: FinishedRange;
  heading?: string;
  /** Compact home card: shorter empty copy + link to full history. */
  compact?: boolean;
  showAllHistoryLink?: boolean;
};

const RANGE_LABEL: Record<FinishedRange, string> = {
  day: "Day",
  week: "Week",
  all: "All",
};

export function FinishedHistory({
  finished,
  listProps,
  ranges = ["day", "week", "all"],
  defaultRange,
  heading = "Finished tasks",
  compact = false,
  showAllHistoryLink = false,
}: Props) {
  const today = listProps.today || sgtDateString();
  const initial =
    defaultRange && ranges.includes(defaultRange) ? defaultRange : ranges[0] ?? "week";
  const [range, setRange] = useState<FinishedRange>(initial);

  const filtered = useMemo(
    () => filterFinishedByRange(finished, range, today),
    [finished, range, today],
  );
  const groups = useMemo(() => finishedGroupsByDate(filtered), [filtered]);

  return (
    <div className={`finished-history${compact ? " compact" : ""}`}>
      <div className="finished-history-head">
        {heading ? <h4>{heading}</h4> : null}
        <div className="range-tabs" role="tablist" aria-label="Finished history range">
          {ranges.map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={range === key}
              className={range === key ? "range-tab active" : "range-tab"}
              onClick={() => setRange(key)}
            >
              {RANGE_LABEL[key]}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <p className="empty">
          {range === "day"
            ? "Nothing finished today yet."
            : range === "week"
              ? "Nothing finished this week yet."
              : "Nothing finished yet — check a task to stamp the finish time."}
        </p>
      ) : (
        <div className="finished-date-groups">
          {groups.map((group) => (
            <div key={group.date} className="finished-date-group">
              <h5 className="finished-date-label">
                <time dateTime={group.date}>{dateLabel(group.date)}</time>
                <span className="finished-date-count">
                  {group.tasks.length}{" "}
                  {group.tasks.length === 1 ? "task" : "tasks"}
                </span>
              </h5>
              <TaskList tasks={group.tasks} {...listProps} finished />
            </div>
          ))}
        </div>
      )}

      {showAllHistoryLink ? (
        <div className="cta-row finished-history-cta">
          <Link className="btn-secondary" href="/finished">
            View all history
          </Link>
        </div>
      ) : null}
    </div>
  );
}
