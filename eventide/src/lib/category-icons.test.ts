import { defaultIconForSlug, resolveCategoryIcon } from "./category-icons";

describe("resolveCategoryIcon", () => {
  it("uses stored icon when valid", () => {
    expect(resolveCategoryIcon("custom", "moon")).toBe("moon");
  });

  it("falls back to default slug mapping", () => {
    expect(resolveCategoryIcon("work_learn", null)).toBe("book");
    expect(resolveCategoryIcon("freedom")).toBe("compass");
    expect(resolveCategoryIcon("health", "nope")).toBe("leaf");
  });

  it("uses tag for unknown custom categories", () => {
    expect(defaultIconForSlug("my_stuff")).toBe("tag");
    expect(resolveCategoryIcon("my_stuff")).toBe("tag");
  });
});
