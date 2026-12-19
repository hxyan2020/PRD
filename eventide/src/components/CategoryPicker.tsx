"use client";

import type { CategoryRow } from "@/lib/types";
import { CategoryIcon } from "./CategoryIcon";

type Props = {
  categories: CategoryRow[];
  value: string;
  onChange: (slug: string) => void;
  disabled?: boolean;
  name?: string;
};

export function CategoryPicker({ categories, value, onChange, disabled, name }: Props) {
  const selected = categories.find((c) => c.slug === value) ?? categories[0];
  return (
    <div className="category-picker" role="listbox" aria-label="Category" aria-disabled={disabled}>
      {name ? <input type="hidden" name={name} value={selected?.slug ?? value} /> : null}
      {categories.map((c) => {
        const active = (selected?.slug ?? value) === c.slug;
        return (
          <button
            key={c.id}
            type="button"
            role="option"
            aria-selected={active}
            className={`category-chip${active ? " active" : ""}`}
            disabled={disabled}
            onClick={() => onChange(c.slug)}
          >
            <CategoryIcon icon={c.icon} slug={c.slug} />
            <span>{c.label}</span>
          </button>
        );
      })}
    </div>
  );
}
