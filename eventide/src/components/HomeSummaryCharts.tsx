"use client";

import { useId, useMemo, useState } from "react";
import { plainTextFromHtml } from "@/lib/rich-text";
import { formatHoursCompact } from "@/lib/work-time";
import {
  aggregateCategories,
  maxFinishedCount,
  maxScore,
  type CategoryCount,
  type SummaryDayPoint,
} from "@/lib/home-summary";
import { dateLabel } from "./duskline-ui";

type Props = {
  points: SummaryDayPoint[];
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
}: {
  point: SummaryDayPoint;
  categoryLabels?: Record<string, string>;
}) {
  return (
    <div className="summary-breakdown" role="status">
      <p className="summary-breakdown-title">
        <time dateTime={point.date}>{dateLabel(point.date)}</time>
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
            {point.finishedTasks.map((task) => (
              <li key={task.id}>{plainTextFromHtml(task.title) || task.title}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="summary-breakdown-empty">No finished tasks this day.</p>
      )}
    </div>
  );
}

function axisLabel(point: SummaryDayPoint, index: number, total: number): string {
  if (total <= 7) return point.weekday;
  if (total <= 31) {
    const day = Number(point.date.slice(8, 10));
    return String(day);
  }
  if (index === 0 || index === total - 1 || index % Math.ceil(total / 5) === 0) {
    return `${point.date.slice(5, 7)}/${point.date.slice(8, 10)}`;
  }
  return "";
}

function LineChart({
  points,
  categoryLabels,
}: {
  points: SummaryDayPoint[];
  categoryLabels?: Record<string, string>;
}) {
  const [activeDate, setActiveDate] = useState<string | null>(null);
  const active = points.find((p) => p.date === activeDate) ?? null;
  const gid = useId();
  const maxTasks = maxFinishedCount(points);
  const scoreCeiling = maxScore(points);

  const layout = useMemo(() => {
    const width = 320;
    const height = 148;
    const padL = 8;
    const padR = 8;
    const padT = 14;
    const padB = 28;
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;
    const n = Math.max(points.length, 1);
    const xAt = (i: number) =>
      n === 1 ? padL + innerW / 2 : padL + (i / (n - 1)) * innerW;
    const yTasks = (count: number) => padT + innerH - (count / maxTasks) * innerH;
    const yScore = (score: number) =>
      padT + innerH - (Math.min(score, scoreCeiling) / scoreCeiling) * innerH;

    const taskPath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(2)} ${yTasks(p.finishedCount).toFixed(2)}`)
      .join(" ");
    const scorePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${xAt(i).toFixed(2)} ${yScore(p.score).toFixed(2)}`)
      .join(" ");

    const dots = points.map((p, i) => ({
      point: p,
      x: xAt(i),
      yTasks: yTasks(p.finishedCount),
      yScore: yScore(p.score),
      label: axisLabel(p, i, points.length),
    }));

    return { width, height, padT, padB, padL, padR, innerH, taskPath, scorePath, dots };
  }, [points, maxTasks, scoreCeiling]);

  if (points.length === 0) {
    return (
      <div className="summary-chart line-chart">
        <p className="summary-breakdown-empty">No progress data in this range yet.</p>
      </div>
    );
  }

  return (
    <div className="summary-chart line-chart">
      <svg
        className="summary-line-svg"
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label="Progress line chart for finished tasks and score"
      >
        <line
          className="summary-line-baseline"
          x1={layout.padL}
          x2={layout.width - layout.padR}
          y1={layout.padT + layout.innerH}
          y2={layout.padT + layout.innerH}
        />
        <path className="summary-line-path score" d={layout.scorePath} fill="none" />
        <path className="summary-line-path tasks" d={layout.taskPath} fill="none" />
        {layout.dots.map(({ point, x, yTasks, yScore, label }) => {
          const isActive = activeDate === point.date;
          return (
            <g key={point.date}>
              <circle
                className={`summary-line-dot score${isActive ? " active" : ""}`}
                cx={x}
                cy={yScore}
                r={isActive ? 4.5 : 3}
              />
              <circle
                className={`summary-line-dot tasks${isActive ? " active" : ""}`}
                cx={x}
                cy={yTasks}
                r={isActive ? 4.5 : 3}
              />
              {label ? (
                <text
                  className={`summary-line-axis${isActive ? " active" : ""}`}
                  x={x}
                  y={layout.height - 8}
                  textAnchor="middle"
                >
                  {label}
                </text>
              ) : null}
              <rect
                className="summary-line-hit"
                x={x - Math.max(10, 320 / (points.length * 2))}
                y={layout.padT}
                width={Math.max(20, 320 / points.length)}
                height={layout.innerH}
                role="button"
                tabIndex={0}
                aria-label={`${point.weekday} ${dateLabel(point.date)}: ${point.finishedCount} finished, score ${point.score}. Show details.`}
                aria-pressed={isActive}
                onMouseEnter={() => setActiveDate(point.date)}
                onFocus={() => setActiveDate(point.date)}
                onClick={() =>
                  setActiveDate((prev) => (prev === point.date ? null : point.date))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveDate((prev) => (prev === point.date ? null : point.date));
                  }
                }}
              />
            </g>
          );
        })}
      </svg>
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

export function HomeSummaryCharts({ points, categoryLabels }: Props) {
  const categories = aggregateCategories(points);
  const total = points.reduce((sum, p) => sum + p.finishedCount, 0);

  return (
    <div className="summary-charts-stack">
      <LineChart points={points} categoryLabels={categoryLabels} />
      <CategoryBreakdown
        categories={categories}
        categoryLabels={categoryLabels}
        total={total}
      />
    </div>
  );
}
