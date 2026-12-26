import { NextRequest, NextResponse } from "next/server";
import { listLps } from "@/lib/db";
import { resolveProduct } from "@/lib/products";
import { rankLpsForProduct } from "@/lib/rank";
import {
  filterRankingsByProductFilters,
  parseProductFilters,
  productFiltersActive,
} from "@/lib/scan-filters";
import type { Locale } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const locale = (request.nextUrl.searchParams.get("locale") as Locale) || "en";
  if (!q) return NextResponse.json({ error: "q required" }, { status: 400 });

  const filters = parseProductFilters(request.nextUrl.searchParams);
  const lps = await listLps();
  const result = rankLpsForProduct(lps, q, locale);

  // Optional asset-class override: re-rank if user forced a class different from inference
  let assetClass = result.assetClass;
  let product = result.product;
  if (filters.assetClass && filters.assetClass !== result.assetClass) {
    assetClass = filters.assetClass;
    const profile = resolveProduct(q);
    product = profile?.symbol ?? result.product;
  }

  const rankings = filterRankingsByProductFilters(
    result.rankings,
    filters,
    product,
    assetClass,
  );

  return NextResponse.json({
    ...result,
    product,
    assetClass,
    rankings,
    filters,
    filtersApplied: productFiltersActive(filters),
  });
}
