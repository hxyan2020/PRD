/** Stable icon keys stored on categories.icon */
export const CATEGORY_ICON_KEYS = [
  "compass",
  "book",
  "heart",
  "leaf",
  "spark",
  "star",
  "home",
  "people",
  "sun",
  "moon",
  "flag",
  "tag",
] as const;

export type CategoryIconKey = (typeof CATEGORY_ICON_KEYS)[number];

const DEFAULT_BY_SLUG: Record<string, CategoryIconKey> = {
  freedom: "compass",
  work_learn: "book",
  relationship: "heart",
  health: "leaf",
  experience: "spark",
};

export function isCategoryIconKey(value: string): value is CategoryIconKey {
  return (CATEGORY_ICON_KEYS as readonly string[]).includes(value);
}

/** Resolve a display icon for a category slug / stored icon. */
export function resolveCategoryIcon(
  slug: string,
  icon?: string | null,
): CategoryIconKey {
  if (icon && isCategoryIconKey(icon)) return icon;
  return DEFAULT_BY_SLUG[slug] ?? "tag";
}

export function defaultIconForSlug(slug: string): CategoryIconKey {
  return DEFAULT_BY_SLUG[slug] ?? "tag";
}
