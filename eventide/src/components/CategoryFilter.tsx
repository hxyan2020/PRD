"use client";

import type { CategoryRow } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";

type Props = {
  categories: CategoryRow[];
  /** Empty = all categories. */
  selected: string[];
  onChange: (next: string[]) => void;
  /** Optional aria / layout label. */
  label?: string;
};

/** Multi-select category chips. Empty selection means “All”. */
export function CategoryFilter({
  categories,
  selected,
  onChange,
  label = "Filter by category",
}: Props) {
  const allActive = selected.length === 0;

  function toggle(slug: string) {
    if (selected.includes(slug)) {
      onChange(selected.filter((s) => s !== slug));
      return;
    }
    onChange([...selected, slug]);
  }

  return (
    <div className="category-filter" role="group" aria-label={label}>
      <p className="category-filter-label">{label}</p>
      <div className="category-picker category-filter-chips">
        <button
          type="button"
          className={`category-chip${allActive ? " active" : ""}`}
          aria-pressed={allActive}
          onClick={() => onChange([])}
        >
          All
        </button>
        {categories.map((c) => {
          const active = selected.includes(c.slug);
          return (
            <button
              key={c.id}
              type="button"
              className={`category-chip${active ? " active" : ""}`}
              aria-pressed={active}
              onClick={() => toggle(c.slug)}
            >
              <CategoryIcon icon={c.icon} slug={c.slug} />
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
