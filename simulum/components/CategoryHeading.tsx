"use client";

import { CategoryIcon } from "@/components/CategoryIcon";
import {
  categoryDescription,
  categoryName,
} from "@/lib/i18n/category-labels";
import { useI18n } from "@/lib/i18n/context";
import type { Category } from "@/lib/types";

export function CategoryHeading({ category }: { category: Category }) {
  const { locale } = useI18n();
  const name = categoryName(category.slug, locale, category.name);
  return (
    <>
      <div className="mt-4 flex items-start gap-3 sm:gap-4">
        <span
          className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center border border-line bg-panel/70 text-signal sm:mt-2 sm:h-12 sm:w-12"
          aria-hidden
        >
          <CategoryIcon slug={category.slug} className="h-6 w-6" />
        </span>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
          {name}
        </h1>
      </div>
      <p className="mt-3 max-w-2xl text-ink-soft sm:pl-[3.75rem]">
        {categoryDescription(category.slug, locale, category.description)}
      </p>
    </>
  );
}
