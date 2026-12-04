"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { EvidenceList } from "@/components/EvidenceList";
import { categoryName } from "@/lib/i18n/category-labels";
import { useI18n } from "@/lib/i18n/context";
import { presentEvidence } from "@/lib/i18n/present";
import type { Evidence } from "@/lib/types";

type SortMode = "score-desc" | "score-asc" | "name-asc" | "name-desc";

export function EvidenceCatalogue({
  evidence,
  total,
}: {
  evidence: Evidence[];
  total: number;
}) {
  const { t, locale } = useI18n();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortMode>("score-desc");
  const deferredQuery = useDeferredValue(query);

  const filtered = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    const rows = evidence
      .map((item) => ({ item, presented: presentEvidence(item, locale) }))
      .filter((row) => row.presented.available)
      .filter((row) => {
        if (!needle) return true;
        const hay = [
          row.presented.caption,
          row.presented.body.what,
          row.presented.body.where,
          row.presented.body.when,
          row.presented.body.how,
          row.presented.body.why,
          row.item.title,
          row.item.caption,
          ...row.item.categories.map((c) =>
            categoryName(c.slug, locale, c.name),
          ),
          ...row.item.categories.map((c) => c.slug),
        ]
          .join(" ")
          .toLowerCase();
        return hay.includes(needle);
      });

    const collator = new Intl.Collator(locale, { sensitivity: "base" });
    rows.sort((a, b) => {
      switch (sort) {
        case "score-asc":
          return a.item.ratings.overall - b.item.ratings.overall;
        case "name-asc":
          return collator.compare(a.presented.caption, b.presented.caption);
        case "name-desc":
          return collator.compare(b.presented.caption, a.presented.caption);
        case "score-desc":
        default:
          return b.item.ratings.overall - a.item.ratings.overall;
      }
    });

    return rows.map((row) => row.item);
  }, [deferredQuery, evidence, locale, sort]);

  const showing = filtered.length;

  return (
    <section className="pt-2 sm:pt-8">
      <p className="hud-label">{t("nav.evidence")}</p>
      <h1 className="mt-2 font-display text-[2rem] font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
        {t("evidence.title")}
      </h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-soft sm:text-base">
        {total.toLocaleString()} {t("evidence.blurb")}
      </p>

      <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-end sm:gap-4">
        <label className="block min-w-0 flex-1">
          <span className="hud-label">{t("evidence.searchLabel")}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("evidence.search")}
            autoComplete="off"
            spellCheck={false}
            className="mt-2 w-full border border-line bg-panel/50 px-3 py-2.5 font-mono text-sm text-ink outline-none transition placeholder:text-mist/70 focus:border-signal/60 focus:ring-1 focus:ring-signal/40"
          />
        </label>
        <label className="block w-full sm:w-56">
          <span className="hud-label">{t("evidence.sort")}</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="mt-2 w-full appearance-none border border-line bg-panel/50 px-3 py-2.5 font-mono text-sm text-ink outline-none transition focus:border-signal/60 focus:ring-1 focus:ring-signal/40"
          >
            <option value="score-desc">{t("evidence.sort.scoreDesc")}</option>
            <option value="score-asc">{t("evidence.sort.scoreAsc")}</option>
            <option value="name-asc">{t("evidence.sort.nameAsc")}</option>
            <option value="name-desc">{t("evidence.sort.nameDesc")}</option>
          </select>
        </label>
      </div>

      <p className="mt-3 font-mono text-[11px] uppercase tracking-wider text-mist">
        {t("evidence.showing")
          .replace("{shown}", String(showing))
          .replace("{total}", String(total))}
      </p>

      <div className="mech-rule mt-4 sm:mt-6" />
      <div className="mt-0">
        <EvidenceList
          evidence={filtered}
          emptyLabel={
            deferredQuery.trim()
              ? t("evidence.noMatches")
              : t("evidence.empty")
          }
        />
      </div>
    </section>
  );
}
