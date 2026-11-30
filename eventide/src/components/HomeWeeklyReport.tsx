"use client";

import { useEffect, useState } from "react";
import { dateLabel, severityClass } from "./eventide-ui";
import { plainTextFromHtml } from "@/lib/rich-text";
import {
  homeWeeklyDismissKey,
  type WeeklyGratitude,
  type WeeklySummary,
} from "@/lib/weekly";

type HomeWeeklyPayload = WeeklySummary & {
  notificationBody?: string;
  schedule?: string;
};

export function HomeWeeklyReport() {
  const [report, setReport] = useState<HomeWeeklyPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/weekly-summary?mode=home", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as HomeWeeklyPayload;
        if (cancelled || !data?.end) return;
        if (localStorage.getItem(homeWeeklyDismissKey(data.end)) === "1") return;
        setReport(data);
      } catch {
        // Non-blocking: Home still works without the week review card.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (!report) return null;

  const gratitudePreviews = report.gratitudes
    .map((g: WeeklyGratitude) => ({
      ...g,
      preview: plainTextFromHtml(g.gratitude_text).trim(),
    }))
    .filter((g) => g.preview);

  function dismiss() {
    const friday = report?.end;
    if (!friday) return;
    localStorage.setItem(homeWeeklyDismissKey(friday), "1");
    setReport(null);
  }

  return (
    <aside className="home-weekly-report" aria-label="Week review">
      <div className="home-weekly-report-head">
        <div>
          <p className="home-weekly-kicker">Week review</p>
          <h4>
            {dateLabel(report.start)} – {dateLabel(report.end)}
          </h4>
        </div>
        <button
          type="button"
          className="home-weekly-dismiss"
          aria-label="Dismiss week review"
          onClick={dismiss}
        >
          <span aria-hidden="true">×</span>
        </button>
      </div>

      <p className="home-weekly-tasks">
        {report.completedCount === 0
          ? "No tasks completed Mon–Fri."
          : report.completedCount === 1
            ? "1 task completed."
            : `${report.completedCount} tasks completed.`}
      </p>
      {report.completedTitles.length > 0 ? (
        <ul className="home-weekly-task-list">
          {report.completedTitles.slice(0, 5).map((title, i) => (
            <li key={`${i}-${title}`}>{plainTextFromHtml(title) || title}</li>
          ))}
          {report.completedTitles.length > 5 ? (
            <li className="home-weekly-more">+{report.completedTitles.length - 5} more</li>
          ) : null}
        </ul>
      ) : null}

      <p className="home-weekly-gratitude-label">
        {gratitudePreviews.length === 0
          ? "No gratitude lodged this week."
          : gratitudePreviews.length === 1
            ? "1 gratitude lodged"
            : `${gratitudePreviews.length} gratitudes lodged`}
      </p>
      {gratitudePreviews.length > 0 ? (
        <ul className="home-weekly-gratitude-list">
          {gratitudePreviews.slice(0, 4).map((g) => (
            <li key={`${g.entry_date}-${g.gratitude_severity}`}>
              <span className={severityClass(g.gratitude_severity)}>{g.gratitude_severity}</span>
              <span>{g.preview.length > 90 ? `${g.preview.slice(0, 87)}…` : g.preview}</span>
            </li>
          ))}
          {gratitudePreviews.length > 4 ? (
            <li className="home-weekly-more">+{gratitudePreviews.length - 4} more</li>
          ) : null}
        </ul>
      ) : null}
    </aside>
  );
}
