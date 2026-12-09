import { NextRequest, NextResponse } from "next/server";
import { listLps } from "@/lib/db";
import { researchLp } from "@/lib/research";
import {
  filterLpsByLpFilters,
  lpFiltersActive,
  lpsToRankedList,
  parseLpFilters,
} from "@/lib/scan-filters";
import type { Locale } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const locale = (request.nextUrl.searchParams.get("locale") as Locale) || "en";
  const filters = parseLpFilters(request.nextUrl.searchParams);
  const active = lpFiltersActive(filters);

  if (!q && !active) {
    return NextResponse.json({ error: "q or filters required" }, { status: 400 });
  }

  const lps = await listLps();
  const matches = filterLpsByLpFilters(lps, filters, q || undefined);

  const emptyMsg =
    locale === "zh-TW"
      ? "沒有符合條件的 LP"
      : locale === "zh-CN"
        ? "没有符合条件的 LP"
        : "No LPs match these filters";

  // Unknown name with no filters → live research / new-LP discovery
  if (q && !active && matches.length === 0) {
    const result = await researchLp(lps, q, locale);
    return NextResponse.json({
      mode: "detail" as const,
      filters,
      filtersApplied: false,
      ...result,
    });
  }

  // Exactly one repository hit → detail card
  if (matches.length === 1) {
    const result = await researchLp(lps, matches[0]!.name, locale);
    return NextResponse.json({
      mode: "detail" as const,
      filters,
      filtersApplied: active,
      ...result,
    });
  }

  // Zero or many hits under filters / partial name → list
  return NextResponse.json({
    mode: "list" as const,
    query: q,
    filters,
    filtersApplied: active,
    rankings: lpsToRankedList(matches),
    researchedAt: new Date().toISOString(),
    message: matches.length === 0 ? emptyMsg : undefined,
  });
}
