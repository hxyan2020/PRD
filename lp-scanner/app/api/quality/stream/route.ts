import { listLps } from "@/lib/db";
import { buildApiPrefetchInventory } from "@/lib/quality-api-gates";
import { fetchQualityLiveApis } from "@/lib/quality-live-apis";
import { buildQualityReport, stepDelayMs } from "@/lib/quality-research";
import { rankLpsForProduct } from "@/lib/rank";
import { findLp, researchLp } from "@/lib/research";
import { resolveProduct } from "@/lib/products";
import type { Locale, LpRecord } from "@/lib/types";
import { isZh } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = (url.searchParams.get("mode") as "product" | "lp") || "product";
  const query = url.searchParams.get("q")?.trim() ?? "";
  const lpId = url.searchParams.get("lpId")?.trim() ?? "";
  const productHint = url.searchParams.get("product")?.trim() || undefined;
  const locale = (url.searchParams.get("locale") as Locale) || "en";

  if (!query && !lpId) {
    return new Response("q or lpId required", { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      };

      try {
        send("status", {
          phase: "init",
          message: isZh(locale)
            ? "正在加载仓库…"
            : "Loading repository…",
        });

        const all = await listLps();
        let report;

        if (mode === "product") {
          const rankedEarly = rankLpsForProduct(all, query, locale);
          const related = rankedEarly.rankings.filter((r) => r.offersProduct);
          const pool = related.length ? related : rankedEarly.rankings;
          const profile = resolveProduct(rankedEarly.product);

          // 1) Prefetch APIs first — before step work
          send("status", {
            phase: "live_apis",
            message: isZh(locale)
              ? `开始质量测试：先自动捞取 ${rankedEarly.product} 公开 API…`
              : `Quality test start: prefetching public APIs for ${rankedEarly.product}…`,
          });
          const liveApi = await fetchQualityLiveApis({
            locale,
            symbol: profile?.symbol ?? rankedEarly.product,
            assetClass: profile?.assetClass,
            lps: pool.map((r) => r.lp),
          });
          const inventory = buildApiPrefetchInventory(liveApi, locale);
          send("api_prefetch", inventory);
          send("status", {
            phase: "live_apis",
            message: inventory.summaryLine,
          });

          send("status", {
            phase: "rank",
            message: isZh(locale)
              ? `正在对品种 ${query} 排序候选 LP…`
              : `Ranking candidate LPs for ${query}…`,
          });
          const ranked = rankedEarly;
          send("status", {
            phase: "live",
            message: isZh(locale)
              ? `正在拉取 ${pool.length} 家相关 LP 的仓库实档与公开资料…`
              : `Pulling repository profiles + public sources for ${pool.length} related LPs…`,
          });
          const liveBySlug: Record<string, string[]> = {};
          const liveFindings: string[] = [];
          const liveTargets = pool.slice(0, 5);
          for (let i = 0; i < liveTargets.length; i++) {
            const row = liveTargets[i]!;
            send("status", {
              phase: "live",
              current: row.lp.name,
              index: i + 1,
              total: liveTargets.length,
              message: isZh(locale)
                ? `正在研究 ${row.lp.name}（${i + 1}/${liveTargets.length}）…`
                : `Researching ${row.lp.name} (${i + 1}/${liveTargets.length})…`,
            });
            const live = await researchLp(all, row.lp.name, locale).catch(() => null);
            if (!live) continue;
            liveBySlug[row.lp.slug] = live.liveFindings.slice(0, 4);
            for (const f of live.liveFindings.slice(0, 2)) {
              liveFindings.push(`${row.lp.name}: ${f}`);
            }
          }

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
          send("status", {
            phase: "resolve",
            message: isZh(locale)
              ? `正在解析 LP ${query || lpId}…`
              : `Resolving LP ${query || lpId}…`,
          });
          const matched = lpId
            ? all.find((l) => l.id === lpId || l.slug === lpId)
            : findLp(all, query);
          const primary: LpRecord =
            matched ??
            ({
              id: "draft",
              slug: "draft",
              name: query || lpId,
              aliases: [],
              category: "traditional",
              usedByVantage: false,
              regions: ["Global"],
              hours: "24/5",
              assetClasses: ["fx"],
              products: [],
              costTier: "negotiated",
              pricingQuality: 3,
              latencyProfile: "medium",
              regulation: ["Unverified"],
              strengths: [],
              weaknesses: ["Not yet in repository"],
              bestFor: [],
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
            } as LpRecord);
          const peers = all
            .filter((l) => l.id !== primary.id)
            .filter(
              (l) =>
                l.category === primary.category ||
                l.assetClasses.some((a) => primary.assetClasses.includes(a)),
            )
            .slice(0, 4);
          const ranked = productHint
            ? rankLpsForProduct(all, productHint, locale)
            : undefined;
          const productForApis = productHint ?? ranked?.product;
          const profile = productForApis ? resolveProduct(productForApis) : undefined;

          send("status", {
            phase: "live_apis",
            message: isZh(locale)
              ? `开始质量测试：先自动捞取${profile?.symbol ? ` ${profile.symbol}` : ""} 公开 API…`
              : `Quality test start: prefetching public APIs${profile?.symbol ? ` for ${profile.symbol}` : ""}…`,
          });
          const liveApi = await fetchQualityLiveApis({
            locale,
            symbol: profile?.symbol ?? productForApis,
            assetClass: profile?.assetClass ?? primary.assetClasses[0],
            lps: [primary, ...peers],
          });
          const inventory = buildApiPrefetchInventory(liveApi, locale);
          send("api_prefetch", inventory);
          send("status", {
            phase: "live_apis",
            message: inventory.summaryLine,
          });

          send("status", {
            phase: "live",
            message: isZh(locale)
              ? "正在拉取公开资料与品种适配分…"
              : "Pulling public sources + product-fit scores…",
          });
          const live = await researchLp(all, primary.name, locale).catch(() => null);

          report = buildQualityReport({
            mode: "lp",
            locale,
            product: productHint,
            lps: [primary, ...peers],
            rankings: ranked?.rankings,
            liveFindings: live?.liveFindings?.slice(0, 4) ?? [],
            liveApi,
          });
        }

        send("meta", {
          subject: report.subject,
          product: report.product,
          overallScore: report.overallScore,
          stepCount: report.steps.length,
          generatedAt: report.generatedAt,
          skippedSteps: report.steps.filter((s) => s.status === "skipped").map((s) => s.id),
        });

        if (report.apiPrefetch) {
          send("api_prefetch", report.apiPrefetch);
        }

        for (const step of report.steps) {
          const skipped = step.status === "skipped";
          send("status", {
            phase: "steps",
            current: step.title,
            index: step.index,
            total: report.steps.length,
            message: skipped
              ? isZh(locale)
                ? `步骤 ${step.index}/${report.steps.length}：跳过 — ${step.title}`
                : `Step ${step.index}/${report.steps.length}: skipped — ${step.title}`
              : isZh(locale)
                ? `步骤 ${step.index}/${report.steps.length}：${step.title}`
                : `Step ${step.index}/${report.steps.length}: ${step.title}`,
          });
          send("step_start", {
            id: step.id,
            index: step.index,
            title: step.title,
            action: step.action,
            skipped,
          });
          await new Promise((r) => setTimeout(r, stepDelayMs(step.index, step.status)));
          send("step_done", step);
        }

        if (report.mode === "product" && report.lpCards?.length) {
          for (let i = 0; i < report.lpCards.length; i++) {
            const card = report.lpCards[i]!;
            send("status", {
              phase: "lp_cards",
              current: card.name,
              index: i + 1,
              total: report.lpCards.length,
              message: isZh(locale)
                ? `汇总 LP 质量卡 ${card.name}（${i + 1}/${report.lpCards.length}）…`
                : `Summarising LP card ${card.name} (${i + 1}/${report.lpCards.length})…`,
            });
            send("lp_card", card);
            await new Promise((r) => setTimeout(r, 80));
          }
        }

        if (report.quotingStrategy) {
          send("strategy", report.quotingStrategy);
        }

        if (report.integrationFeasibility) {
          send("status", {
            phase: "integration",
            message: isZh(locale)
              ? "正在汇总接入可行性（接口 / 费用 / 商务联系）…"
              : "Summarising integration feasibility (API / fees / BD contacts)…",
          });
          send("integration", report.integrationFeasibility);
        }

        send("complete", {
          report: {
            ...report,
          },
        });
      } catch (err) {
        send("error", {
          message: err instanceof Error ? err.message : "quality research failed",
        });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
    },
  });
}
