import { NextRequest, NextResponse } from "next/server";
import { listLps } from "@/lib/db";
import { fetchQualityLiveApis } from "@/lib/quality-live-apis";
import { buildPrintableHtml, buildQualityReport } from "@/lib/quality-research";
import { rankLpsForProduct } from "@/lib/rank";
import { findLp, researchLp } from "@/lib/research";
import { resolveProduct } from "@/lib/products";
import type { Locale } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as {
    mode?: "product" | "lp";
    query?: string;
    lpId?: string;
    product?: string;
    locale?: Locale;
    format?: "json" | "html";
  };
  const mode = body.mode ?? "product";
  const query = body.query?.trim() ?? "";
  const locale = body.locale ?? "en";
  if (!query && !body.lpId) {
    return NextResponse.json({ error: "query or lpId required" }, { status: 400 });
  }

  const all = await listLps();

  let report;
  if (mode === "product") {
    const ranked = rankLpsForProduct(all, query, locale);
    const related = ranked.rankings.filter((r) => r.offersProduct);
    const pool = related.length ? related : ranked.rankings;
    const liveBySlug: Record<string, string[]> = {};
    const liveFindings: string[] = [];
    for (const row of pool.slice(0, 5)) {
      const live = await researchLp(all, row.lp.name, locale).catch(() => null);
      if (!live) continue;
      liveBySlug[row.lp.slug] = live.liveFindings.slice(0, 4);
      for (const f of live.liveFindings.slice(0, 2)) {
        liveFindings.push(`${row.lp.name}: ${f}`);
      }
    }
    const profile = resolveProduct(ranked.product);
    const liveApi = await fetchQualityLiveApis({
      locale,
      symbol: profile?.symbol ?? ranked.product,
      assetClass: profile?.assetClass,
      lps: pool.map((r) => r.lp),
    });
    report = buildQualityReport({
      mode: "product",
      locale,
      product: ranked.product,
      lps: pool.map((r) => r.lp),
      rankings: pool,
      liveFindings: liveFindings.slice(0, 10),
      liveBySlug,
      liveApi,
    });
  } else {
    const matched = body.lpId
      ? all.find((l) => l.id === body.lpId || l.slug === body.lpId)
      : findLp(all, query);
    const productHint = body.product?.trim() || undefined;
    if (!matched) {
      const draft = {
        id: "draft",
        slug: "draft",
        name: query,
        aliases: [] as string[],
        category: "traditional" as const,
        usedByVantage: false,
        regions: ["Global"],
        hours: "24/5" as const,
        assetClasses: ["fx" as const],
        products: [] as string[],
        costTier: "negotiated" as const,
        pricingQuality: 3 as const,
        latencyProfile: "medium" as const,
        regulation: ["Unverified"],
        strengths: [] as string[],
        weaknesses: ["Not yet in repository — proxy scores only"],
        bestFor: [] as string[],
        notes: "",
        kbBodyEn: "",
        kbBodyZh: "",
        scoreHints: {
          gold: 50,
          fxMajors: 50,
          indices: 50,
          oil: 50,
          crypto: 50,
          asia: 50,
        },
        updatedAt: new Date().toISOString(),
      };
      const live = await researchLp(all, query, locale).catch(() => null);
      const profile = productHint ? resolveProduct(productHint) : undefined;
      const liveApi = await fetchQualityLiveApis({
        locale,
        symbol: profile?.symbol ?? productHint,
        assetClass: profile?.assetClass ?? "fx",
        lps: [draft],
      });
      report = buildQualityReport({
        mode: "lp",
        locale,
        product: productHint,
        lps: [draft],
        liveFindings: live?.liveFindings?.slice(0, 4) ?? [],
        liveApi,
      });
    } else {
      const peers = all
        .filter((l) => l.id !== matched.id)
        .filter(
          (l) =>
            l.category === matched.category ||
            l.assetClasses.some((a) => matched.assetClasses.includes(a)),
        )
        .slice(0, 4);
      const live = await researchLp(all, matched.name, locale).catch(() => null);
      const ranked = productHint
        ? rankLpsForProduct(all, productHint, locale)
        : undefined;
      const productForApis = productHint ?? ranked?.product;
      const profile = productForApis ? resolveProduct(productForApis) : undefined;
      const liveApi = await fetchQualityLiveApis({
        locale,
        symbol: profile?.symbol ?? productForApis,
        assetClass: profile?.assetClass ?? matched.assetClasses[0],
        lps: [matched, ...peers],
      });
      report = buildQualityReport({
        mode: "lp",
        locale,
        product: productHint ?? ranked?.product,
        lps: [matched, ...peers],
        rankings: ranked?.rankings,
        liveFindings: live?.liveFindings?.slice(0, 4) ?? [],
        liveApi,
      });
    }
  }

  if (body.format === "html") {
    const html = buildPrintableHtml(report, { assetOrigin: request.nextUrl.origin });
    return new NextResponse(html, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "content-disposition": `attachment; filename="lp-quality-${report.subject.replace(/\s+/g, "-").toLowerCase()}.html"`,
      },
    });
  }

  return NextResponse.json({ report });
}
