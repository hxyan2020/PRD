import { describe, expect, it } from "vitest";
import {
  cycleLocale,
  dateLocale,
  detectBrowserLocale,
  isZh,
  localeText,
  nextLocaleLabel,
  parseStoredLocale,
  toTraditionalChinese,
  traditionalizeDeep,
  zhForLocale,
} from "./locale";
import { t } from "./messages";

describe("locale helpers", () => {
  it("cycles EN → 简中 → 繁中 → EN", () => {
    expect(cycleLocale("en")).toBe("zh-CN");
    expect(cycleLocale("zh-CN")).toBe("zh-TW");
    expect(cycleLocale("zh-TW")).toBe("en");
  });

  it("labels the next language on the toggle", () => {
    expect(nextLocaleLabel("en")).toBe("简中");
    expect(nextLocaleLabel("zh-CN")).toBe("繁中");
    expect(nextLocaleLabel("zh-TW")).toBe("EN");
  });

  it("detects browser locales", () => {
    expect(detectBrowserLocale("zh-TW")).toBe("zh-TW");
    expect(detectBrowserLocale("zh-HK")).toBe("zh-TW");
    expect(detectBrowserLocale("zh-CN")).toBe("zh-CN");
    expect(detectBrowserLocale("en-US")).toBe("en");
  });

  it("parses stored locales", () => {
    expect(parseStoredLocale("zh-TW")).toBe("zh-TW");
    expect(parseStoredLocale("fr")).toBeNull();
  });

  it("marks both Chinese scripts as zh", () => {
    expect(isZh("zh-CN")).toBe(true);
    expect(isZh("zh-TW")).toBe(true);
    expect(isZh("en")).toBe(false);
  });

  it("maps date locales", () => {
    expect(dateLocale("zh-TW")).toBe("zh-TW");
    expect(dateLocale("zh-CN")).toBe("zh-CN");
    expect(dateLocale("en")).toBe("en-SG");
  });
});

describe("繁中 messages", () => {
  it("returns Traditional Chinese chrome strings", () => {
    expect(t("zh-TW", "nav.home")).toBe("首頁");
    expect(t("zh-TW", "nav.knowledge")).toBe("知識庫");
    expect(t("zh-TW", "nav.repository")).toBe("LP倉庫");
    expect(t("zh-TW", "home.scan")).toBe("掃描");
    expect(t("zh-TW", "kb.save")).toBe("儲存");
    expect(t("zh-TW", "quality.dashboard.title")).toBe("量化指標看板");
    expect(t("zh-CN", "quality.dashboard.title")).toBe("量化指标看板");
    expect(t("zh-TW", "detail.weaknesses")).toBe("侷限");
  });
});

describe("localeText / traditionalize", () => {
  it("picks EN / 简中 / 繁中", () => {
    expect(localeText("en", "Hello", "你好")).toBe("Hello");
    expect(localeText("zh-CN", "Hello", "你好")).toBe("你好");
    expect(localeText("zh-TW", "Hello", "仓库")).toBe("倉庫");
    expect(localeText("zh-TW", "Hello", "仓库", "自訂倉庫")).toBe("自訂倉庫");
  });

  it("converts simplified bodies for zh-TW display", () => {
    expect(zhForLocale("zh-TW", "实时质量研究")).toContain("質");
    expect(toTraditionalChinese("数据可得性")).toBe("數據可得性");
    expect(traditionalizeDeep({ a: "仓库", b: [1, "报价"] })).toEqual({
      a: "倉庫",
      b: [1, "報價"],
    });
  });
});
