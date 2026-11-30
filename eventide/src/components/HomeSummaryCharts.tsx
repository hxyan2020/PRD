"use client";

import { useId, useState } from "react";
import { plainTextFromHtml } from "@/lib/rich-text";
import { formatHoursCompact } from "@/lib/work-time";
import {
  aggregateCategories,
  dayMetricBars,
  maxFinishedCount,
  type CategoryCount,
  type DayMetricBar,
  type DayMetricKey,
  type SummaryDayPoint,
} from "@/lib/home-summary";
import { dateLabel } from "./eventide-ui";

type Props = {
  range: "day" | "week";
  dayPoint: SummaryDayPoint;
  weekPoints: SummaryDayPoint[];
  categoryLabels?: Record<string, string>;
};

function CategoryBreakdown({
  categories,
  categoryLabels = {},
  total,
}: {
  categories: CategoryCount[];
  categoryLabels?: Record<string, string>;
  total: number;
}) {
  if (categories.length === 0 || total <= 0) {
    return (
      <div className="summary-category-panel" aria-label="Category breakdown">
        <p className="summary-breakdown-kicker">By category</p>
        <p className="summary-breakdown-empty">No finished tasks to group yet.</p>
      </div>
    );
  }
  const max = Math.max(...categories.map((c) => c.count));
  return (
    <div className="summary-category-panel" aria-label="Category breakdown">
      <p className="summary-breakdown-kicker">By category</p>
      <ul className="summary-category-bars">
        {categories.map((c) => {
          const label = categoryLabels[c.slug] ?? c.slug;
          const pct = Math.round((c.count / total) * 100);
          return (
            <li key={c.slug}>
              <div className="summary-category-row">
                <span className="summary-category-name">{label}</span>
                <strong>
                  {c.count}
                  <em> · {pct}%</em>
                </strong>
              </div>
              <span className="summary-category-track" aria-hidden="true">
                <span
                  className="summary-category-fill"
                  style={{ width: `${Math.max(6, (c.count / max) * 100)}%` }}
                />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Breakdown({
  point,
  categoryLabels = {},
  metric,
}: {
  point: SummaryDayPoint;
  categoryLabels?: Record<string, string>;
  metric?: DayMetricKey | null;
}) {
  return (
    <div className="summary-breakdown" role="status">
      <p className="summary-breakdown-title">
        <time dateTime={point.date}>{dateLabel(point.date)}</time>
        {metric === "score"
          ? " · score"
          : metric === "tasks"
            ? " · tasks"
            : metric === "work"
              ? " · work"
              : ""}
      </p>
      <ul className="summary-breakdown-stats">
        <li>
          <span>Score</span>
          <strong>
            {point.score}
            <em>
              · earned {point.earned}
              {point.possible > 0 ? ` / ${point.possible} on plate` : ""}
            </em>
          </strong>
        </li>
        <li>
          <span>Finished</span>
          <strong>
            {point.finishedCount} task{point.finishedCount === 1 ? "" : "s"}
            {point.journalCompleted !== point.finishedCount ? (
              <em> · journal {point.journalCompleted}</em>
            ) : null}
          </strong>
        </li>
        <li>
          <span>Work</span>
          <strong>{formatHoursCompact(point.workMs)}</strong>
        </li>
        {point.openCount > 0 ? (
          <li>
            <span>Still open</span>
            <strong>{point.openCount}</strong>
          </li>
        ) : null}
      </ul>
      {point.categories.length > 0 ? (
        <div className="summary-breakdown-cats">
          <p className="summary-breakdown-kicker">By category</p>
          <ul>
            {point.categories.map((c) => (
              <li key={c.slug}>
                <span>{categoryLabels[c.slug] ?? c.slug}</span>
                <strong>{c.count}</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {point.finishedTasks.length > 0 ? (
        <div className="summary-breakdown-tasks">
          <p className="summary-breakdown-kicker">Tasks</p>
          <ul>
            {point.finishedTasks.slice(0, 8).map((task) => (
              <li key={task.id}>{plainTextFromHtml(task.title) || task.title}</li>
            ))}
            {point.finishedTasks.length > 8 ? (
              <li className="home-weekly-more">+{point.finishedTasks.length - 8} more</li>
            ) : null}
          </ul>
        </div>
      ) : (
        <p className="summary-breakdown-empty">No finished tasks this day.</p>
      )}
    </div>
  );
}

function DayChart({
  point,
  categoryLabels,
}: {
  point: SummaryDayPoint;
  categoryLabels?: Record<string, string>;
}) {
  const bars = dayMetricBars(point);
  const [active, setActive] = useState<DayMetricKey | null>(null);
  const selected = bars.find((b) => b.key === active) ?? null;

  return (
    <div className="summary-chart day-chart">
      <div className="summary-chart-bars" role="list" aria-label="Today metrics">
        {bars.map((bar: DayMetricBar) => {
          const isActive = active === bar.key;
          return (
            <button
              key={bar.key}
              type="button"
              role="listitem"
              className={`summary-bar-col${isActive ? " active" : ""}`}
              aria-pressed={isActive}
              aria-label={`${bar.label} ${bar.display}. Show details.`}
              onMouseEnter={() => setActive(bar.key)}
              onFocus={() => setActive(bar.key)}
              onClick={() => setActive((prev) => (prev === bar.key ? null : bar.key))}
            >
              <span className="summary-bar-track" aria-hidden="true">
                <span
                  className={`summary-bar-fill metric-${bar.key}`}
                  style={{ height: `${Math.max(8, bar.ratio * 100)}%` }}
                />
              </span>
              <span className="summary-bar-value">{bar.display}</span>
              <span className="summary-bar-label">{bar.label}</span>
            </button>
          );
        })}
      </div>
      {selected ? (
        <Breakdown point={point} categoryLabels={categoryLabels} metric={selected.key} />
      ) : (
        <p className="summary-chart-hint">Hover or tap a bar for the breakdown.</p>
      )}
    </div>
  );
}

function WeekChart({
  points,
  categoryLabels,
}: {
  points: SummaryDayPoint[];
  categoryLabels?: Record<string, string>;
}) {
  const maxTasks = maxFinishedCount(points);
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const active = points.find((p) => p.date === activeDate) ?? null;
  const gid = useId();

  return (
    <div className="summary-chart week-chart">
      <div className="summary-chart-bars" role="list" aria-label="This week finished tasks">
        {points.map((point) => {
          const isActive = activeDate === point.date;
          const taskRatio = point.finishedCount / maxTasks;
          const scoreRatio = point.score / 100;
          return (
            <button
              key={point.date}
              type="button"
              role="listitem"
              className={`summary-bar-col${isActive ? " active" : ""}`}
              aria-pressed={isActive}
              aria-label={`${point.weekday} ${dateLabel(point.date)}: ${point.finishedCount} finished, score ${point.score}. Show details.`}
              onMouseEnter={() => setActiveDate(point.date)}
              onFocus={() => setActiveDate(point.date)}
              onClick={() =>
                setActiveDate((prev) => (prev === point.date ? null : point.date))
              }
            >
              <span className="summary-bar-track dual" aria-hidden="true">
                <span
                  className="summary-bar-fill metric-score ghost"
                  style={{ height: `${Math.max(point.score > 0 ? 6 : 0, scoreRatio * 100)}%` }}
                />
                <span
                  className="summary-bar-fill metric-tasks"
                  style={{ height: `${Math.max(point.finishedCount > 0 ? 8 : 0, taskRatio * 100)}%` }}
                />
              </span>
              <span className="summary-bar-value">{point.finishedCount}</span>
              <span className="summary-bar-label">{point.weekday}</span>
            </button>
          );
        })}
      </div>
      <p className="summary-chart-legend" id={gid}>
        <span className="legend-swatch tasks" /> Tasks finished
        <span className="legend-swatch score" /> Score
      </p>
      {active ? (
        <Breakdown point={active} categoryLabels={categoryLabels} />
      ) : (
        <p className="summary-chart-hint">Hover or tap a day for the breakdown.</p>
      )}
    </div>
  );
}

export function HomeSummaryCharts({
  range,
  dayPoint,
  weekPoints,
  categoryLabels,
}: Props) {
  const points = range === "day" ? [dayPoint] : weekPoints;
  const categories = aggregateCategories(points);
  const total = points.reduce((sum, p) => sum + p.finishedCount, 0);

  return (
    <div className="summary-charts-stack">
      {range === "day" ? (
        <DayChart point={dayPoint} categoryLabels={categoryLabels} />
      ) : (
        <WeekChart points={weekPoints} categoryLabels={categoryLabels} />
      )}
      <CategoryBreakdown
        categories={categories}
        categoryLabels={categoryLabels}
        total={total}
      />
    </div>
  );
}
