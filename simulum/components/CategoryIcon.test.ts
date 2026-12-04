import { describe, expect, it } from "vitest";
import { CATEGORIES } from "@/lib/data/categories";
import {
  CATEGORY_ICON_SLUGS,
  hasCategoryIcon,
} from "@/components/CategoryIcon";

describe("CategoryIcon", () => {
  it("covers every catalogue category slug", () => {
    for (const cat of CATEGORIES) {
      expect(hasCategoryIcon(cat.slug)).toBe(true);
    }
    expect(CATEGORY_ICON_SLUGS.length).toBe(CATEGORIES.length);
  });
});
