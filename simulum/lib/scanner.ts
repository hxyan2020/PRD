import { SEED_EVIDENCE } from "@/lib/data/seed-evidence";
import { ingestCandidates } from "@/lib/catalogue";
import { countUniqueEvidence, getCatalogueStats, sql } from "@/lib/db";
import { fetchWikipediaHdImage } from "@/lib/images";
import { refreshAllSourceHealth } from "@/lib/source-health";
import type { EvidenceCandidate, ScanResult } from "@/lib/types";

async function enrichSeedWithImages(
  seeds: EvidenceCandidate[],
): Promise<EvidenceCandidate[]> {
  const out: EvidenceCandidate[] = [];
  for (const seed of seeds) {
    const url = seed.source.url;
    const match = url.match(/https?:\/\/([a-z]+)\.wikipedia\.org\/wiki\/([^?#]+)/i);
    if (!match || (seed.images && seed.images.length > 0)) {
      out.push(seed);
      continue;
    }
    const lang = match[1];
    const title = decodeURIComponent(match[2].replace(/_/g, " "));
    const image = await fetchWikipediaHdImage(lang, title, url);
    out.push(
      image
        ? {
            ...seed,
            images: [image],
            source: { ...seed.source, imageUrl: image.url },
          }
        : seed,
    );
  }
  return out;
}

/** Daily scan clock: 07:00 Asia/Singapore (23:00 UTC previous day). */
export const DAILY_SCAN_LOCAL_TIME = "07:00";
export const DAILY_SCAN_TIMEZONE = "Asia/Singapore";
export const DAILY_SCAN_CRON_UTC = "0 23 * * *";
export const DAILY_SCAN_LABEL = `daily ${DAILY_SCAN_LOCAL_TIME} ${DAILY_SCAN_TIMEZONE}`;

/** Singapore has no DST — fixed UTC+8. */
const SINGAPORE_OFFSET_MS = 8 * 60 * 60 * 1000;

/**
 * Today's scheduled daily scan instant (07:00 Asia/Singapore), as UTC ms.
 * Even if that time is already past for `now`.
 */
export function getTodaysDailyScanMs(now = new Date()): number {
  const local = new Date(now.getTime() + SINGAPORE_OFFSET_MS);
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();
  const d = local.getUTCDate();
  // Local 07:00 SGT → UTC = 07:00 − 8h
  return Date.UTC(y, m, d, 7, 0, 0) - SINGAPORE_OFFSET_MS;
}

/**
 * Next daily scan instant (07:00 Asia/Singapore), as UTC ISO.
 */
export function getNextDailyScanAt(now = new Date()): string {
  let nextMs = getTodaysDailyScanMs(now);
  if (nextMs <= now.getTime()) {
    nextMs += 24 * 60 * 60 * 1000;
  }
  return new Date(nextMs).toISOString();
}

/**
 * True when today's 07:00 SGT window has opened and no completed scan
 * exists at-or-after that scheduled instant (cron miss / cold start catch-up).
 */
export function isDailyScanDue(
  lastScanAt: string | null | undefined,
  now = new Date(),
): boolean {
  const todayMs = getTodaysDailyScanMs(now);
  if (now.getTime() < todayMs) return false;
  if (!lastScanAt) return true;
  const lastMs = new Date(lastScanAt).getTime();
  if (Number.isNaN(lastMs)) return true;
  return lastMs < todayMs;
}

const WIKI_HOSTS = new Set([
  "en.wikipedia.org",
  "zh.wikipedia.org",
  "hi.wikipedia.org",
  "es.wikipedia.org",
  "fr.wikipedia.org",
  "ar.wikipedia.org",
  "bn.wikipedia.org",
  "pt.wikipedia.org",
  "ru.wikipedia.org",
  "id.wikipedia.org",
  "de.wikipedia.org",
  "ja.wikipedia.org",
  "tr.wikipedia.org",
  "vi.wikipedia.org",
  "ko.wikipedia.org",
  "it.wikipedia.org",
  "th.wikipedia.org",
  "pl.wikipedia.org",
  "nl.wikipedia.org",
  "uk.wikipedia.org",
]);

const PHIL = ["philosophy-metaphysics", "public-discourse"] as const;
const COMP = ["computation-information", "physics-cosmology"] as const;

const SEARCH_QUERIES: Array<{ lang: string; query: string; categories: string[] }> = [
  { lang: "en", query: "simulation hypothesis universe", categories: [...PHIL] },
  { lang: "en", query: "digital physics simulated reality", categories: [...COMP] },
  { lang: "zh", query: "模拟宇宙 假设", categories: [...PHIL] },
  { lang: "hi", query: "सिमुलेशन परिकल्पना", categories: [...PHIL] },
  { lang: "es", query: "hipótesis de simulación", categories: [...PHIL] },
  { lang: "fr", query: "hypothèse de la simulation", categories: [...PHIL] },
  { lang: "ar", query: "فرضية المحاكاة", categories: [...PHIL] },
  { lang: "bn", query: "সিমুলেশন অনুমান", categories: [...PHIL] },
  { lang: "pt", query: "hipótese da simulação", categories: [...PHIL] },
  { lang: "ru", query: "гипотеза симуляции", categories: [...PHIL] },
  { lang: "id", query: "hipotesis simulasi alam semesta", categories: [...PHIL] },
  { lang: "de", query: "Simulationstheorie Universum", categories: [...PHIL] },
  { lang: "ja", query: "シミュレーション仮説", categories: [...PHIL] },
  { lang: "tr", query: "simülasyon hipotezi", categories: [...PHIL] },
  { lang: "vi", query: "giả thuyết mô phỏng", categories: [...PHIL] },
  { lang: "ko", query: "시뮬레이션 가설", categories: [...PHIL] },
  { lang: "it", query: "ipotesi della simulazione", categories: [...PHIL] },
  { lang: "th", query: "สมมติฐานจำลองจักรวาล", categories: [...PHIL] },
  { lang: "pl", query: "hipoteza symulacji", categories: [...PHIL] },
  { lang: "nl", query: "simulatiehypothese", categories: [...PHIL] },
  { lang: "uk", query: "гіпотеза симуляції", categories: [...PHIL] },
];

type WikiSearchItem = {
  title: string;
  snippet: string;
  pageid?: number;
};

function stripHtml(input: string): string {
  return input
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function allowedWikiUrl(lang: string, title: string): string | null {
  const host = `${lang}.wikipedia.org`;
  if (!WIKI_HOSTS.has(host)) return null;
  return `https://${host}/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
}

async function fetchWikiSearch(lang: string, query: string): Promise<WikiSearchItem[]> {
  const host = `${lang}.wikipedia.org`;
  if (!WIKI_HOSTS.has(host)) return [];
  const url = new URL(`https://${host}/w/api.php`);
  url.searchParams.set("action", "query");
  url.searchParams.set("list", "search");
  url.searchParams.set("srsearch", query);
  url.searchParams.set("srlimit", "5");
  url.searchParams.set("format", "json");
  url.searchParams.set("origin", "*");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: { Accept: "application/json", "User-Agent": "SimulumCatalogue/0.2" },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { query?: { search?: WikiSearchItem[] } };
    return data.query?.search ?? [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

const RELEVANCE =
  /simul|simulation|模拟|模擬|hypothèse de la simulation|hip[oó]tesis de simul|simulationstheorie|симуляц|シミュレーション|시물레이션|فرضیة المحاكاة|ipotesi della simul|digital physics|matrix|ancestor|holograph|it from bit|cellular automaton|calculating space/i;

function isRelevantWikiHit(title: string, snippet: string): boolean {
  return RELEVANCE.test(`${title} ${snippet}`);
}

async function wikiItemToCandidate(
  lang: string,
  item: WikiSearchItem,
  categories: string[],
): Promise<EvidenceCandidate | null> {
  const url = allowedWikiUrl(lang, item.title);
  if (!url) return null;
  const snippet = stripHtml(item.snippet || "");
  if (!snippet && !item.title) return null;
  if (!isRelevantWikiHit(item.title, snippet)) return null;
  const image = await fetchWikipediaHdImage(lang, item.title, url);
  return {
    title: item.title,
    summary: snippet || `Wikipedia discussion of ${item.title} related to simulated reality.`,
    language: lang,
    categorySlugs: categories,
    images: image ? [image] : [],
    source: {
      url,
      title: `${item.title} — Wikipedia`,
      snippet,
      language: lang,
      publisher: "Wikipedia",
      imageUrl: image?.url,
    },
  };
}

async function fetchJson<T>(url: string, timeoutMs = 8000): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "SimulumCatalogue/0.3 (+https://simulum.vercel.app)",
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Public forum / social APIs that do not require keys. */
async function fetchSocialCandidates(): Promise<{
  candidates: EvidenceCandidate[];
  sourcesScanned: number;
}> {
  const out: EvidenceCandidate[] = [];
  const seen = new Set<string>();
  let sourcesScanned = 0;

  const push = (candidate: EvidenceCandidate | null) => {
    if (!candidate) return;
    if (seen.has(candidate.source.url)) return;
    seen.add(candidate.source.url);
    out.push(candidate);
  };

  // Hacker News (Algolia)
  sourcesScanned += 1;
  const hn = await fetchJson<{
    hits?: Array<{ objectID?: string; title?: string; url?: string; story_text?: string }>;
  }>(
    "https://hn.algolia.com/api/v1/search?query=simulation%20hypothesis&tags=story&hitsPerPage=5",
  );
  for (const hit of hn?.hits ?? []) {
    const title = (hit.title || "").trim();
    if (!title || !RELEVANCE.test(title)) continue;
    const url =
      hit.url ||
      (hit.objectID ? `https://news.ycombinator.com/item?id=${hit.objectID}` : "");
    if (!url) continue;
    push({
      title,
      summary: hit.story_text?.slice(0, 280) || `Hacker News discussion: ${title}`,
      language: "en",
      categorySlugs: ["public-discourse", "philosophy-metaphysics"],
      source: {
        url,
        title,
        snippet: hit.story_text?.slice(0, 280) || title,
        language: "en",
        publisher: "Hacker News",
      },
    });
  }

  // Philosophy Stack Exchange
  sourcesScanned += 1;
  const se = await fetchJson<{
    items?: Array<{ link?: string; title?: string; body?: string }>;
  }>(
    "https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=activity&q=simulation%20hypothesis&site=philosophy&pagesize=5&filter=default",
  );
  for (const item of se?.items ?? []) {
    const title = stripHtml(item.title || "");
    const url = item.link || "";
    if (!title || !url || !RELEVANCE.test(title)) continue;
    push({
      title,
      summary: `Philosophy Stack Exchange: ${title}`,
      language: "en",
      categorySlugs: ["philosophy-metaphysics", "public-discourse"],
      source: {
        url,
        title,
        snippet: title,
        language: "en",
        publisher: "Philosophy Stack Exchange",
      },
    });
  }

  // Lemmy federated search
  sourcesScanned += 1;
  const lemmy = await fetchJson<{
    posts?: Array<{
      post?: { name?: string; url?: string; body?: string; ap_id?: string };
    }>;
  }>("https://lemmy.world/api/v3/search?q=simulation%20hypothesis&type_=Posts&limit=5");
  for (const row of lemmy?.posts ?? []) {
    const post = row.post;
    const title = (post?.name || "").trim();
    const url = post?.url || post?.ap_id || "";
    if (!title || !url || !RELEVANCE.test(`${title} ${post?.body || ""}`)) continue;
    push({
      title,
      summary: (post?.body || title).slice(0, 280),
      language: "en",
      categorySlugs: ["public-discourse"],
      source: {
        url,
        title,
        snippet: (post?.body || title).slice(0, 280),
        language: "en",
        publisher: "Lemmy",
      },
    });
  }

  // arXiv preprints
  sourcesScanned += 1;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(
      "https://export.arxiv.org/api/query?search_query=all:%22simulation+hypothesis%22+OR+all:%22simulated+reality%22&start=0&max_results=5",
      {
        signal: controller.signal,
        headers: { "User-Agent": "SimulumCatalogue/0.3" },
        cache: "no-store",
      },
    );
    clearTimeout(timer);
    if (res.ok) {
      const xml = await res.text();
      const entries = xml.split("<entry>").slice(1);
      for (const entry of entries) {
        const title = stripHtml(
          entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "",
        );
        const id = entry.match(/<id>([\s\S]*?)<\/id>/)?.[1]?.trim() || "";
        const summary = stripHtml(
          entry.match(/<summary>([\s\S]*?)<\/summary>/)?.[1] || "",
        ).slice(0, 280);
        if (!title || !id || !RELEVANCE.test(`${title} ${summary}`)) continue;
        push({
          title,
          summary: summary || title,
          language: "en",
          categorySlugs: ["philosophy-metaphysics", "physics-cosmology"],
          source: {
            url: id,
            title,
            snippet: summary,
            language: "en",
            publisher: "arXiv",
          },
        });
      }
    }
  } catch {
    // ignore
  }

  return { candidates: out, sourcesScanned };
}

/** Live multilingual Wikipedia + social/forum scan. Falls back silently on network errors. */
export async function fetchWebCandidates(): Promise<{
  candidates: EvidenceCandidate[];
  sourcesScanned: number;
}> {
  const out: EvidenceCandidate[] = [];
  const seenUrls = new Set<string>();
  let sourcesScanned = 0;

  for (const q of SEARCH_QUERIES) {
    const items = await fetchWikiSearch(q.lang, q.query);
    sourcesScanned += items.length || 1;
    for (const item of items) {
      const candidate = await wikiItemToCandidate(q.lang, item, q.categories);
      if (!candidate) continue;
      if (seenUrls.has(candidate.source.url)) continue;
      seenUrls.add(candidate.source.url);
      out.push(candidate);
    }
  }

  const social = await fetchSocialCandidates();
  sourcesScanned += social.sourcesScanned;
  for (const candidate of social.candidates) {
    if (seenUrls.has(candidate.source.url)) continue;
    seenUrls.add(candidate.source.url);
    out.push(candidate);
  }

  return { candidates: out, sourcesScanned };
}

let seedPromise: Promise<void> | null = null;
let scanLock: Promise<ScanResult | null> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await countUniqueEvidence();
      if (count === 0) {
        const seeds = await enrichSeedWithImages(SEED_EVIDENCE);
        await ingestCandidates(seeds, "bootstrap-seed", {
          sourcesScanned: seeds.length,
          scheduleLabel: "bootstrap",
        });
      }
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}

const SCAN_COOLDOWN_MS = 6 * 60 * 60 * 1000;

export async function runWorldwideScan(options?: {
  force?: boolean;
  source?: string;
  scheduleLabel?: string;
}): Promise<ScanResult | null> {
  await ensureSeeded();

  if (!options?.force) {
    const stats = await getCatalogueStats();
    if (stats.lastScanAt) {
      const age = Date.now() - new Date(stats.lastScanAt).getTime();
      if (age < SCAN_COOLDOWN_MS && stats.lastScanAt) {
        const runs = await sql<{ count: string }>(
          `select count(*)::text as count from scan_runs`,
        );
        if (Number(runs[0]?.count ?? 0) > 1) return null;
      }
    }
  }

  if (scanLock) return scanLock;

  scanLock = (async () => {
    const { candidates: web, sourcesScanned } = await fetchWebCandidates();
    const seeds = await enrichSeedWithImages(SEED_EVIDENCE);
    const candidates = [...seeds, ...web];
    // Refresh source health in parallel with ingest (best-effort).
    void refreshAllSourceHealth().catch(() => undefined);
    return ingestCandidates(candidates, options?.source ?? "worldwide-web-scan", {
      sourcesScanned: seeds.length + sourcesScanned,
      scheduleLabel: options?.scheduleLabel ?? "",
    });
  })().finally(() => {
    scanLock = null;
  });

  return scanLock;
}

export async function runDailyScan(): Promise<ScanResult | null> {
  return runWorldwideScan({
    force: true,
    source: "daily-scheduled-scan",
    scheduleLabel: DAILY_SCAN_LABEL,
  });
}

export async function ensureCatalogueFresh(): Promise<{
  uniqueEvidence: number;
  scan: ScanResult | null;
}> {
  await ensureSeeded();
  let scan: ScanResult | null = null;

  // Dev helper: optional auto-scan on page load.
  if (process.env.SIMULUM_AUTO_SCAN === "1") {
    try {
      scan = await runWorldwideScan({ source: "page-refresh-scan" });
    } catch {
      scan = null;
    }
  }

  // Production catch-up: if today's 07:00 SGT scan was missed (cron fail /
  // cold deploy), run it once when the catalogue is loaded.
  if (!scan) {
    try {
      const stats = await getCatalogueStats();
      if (isDailyScanDue(stats.lastScanAt)) {
        scan = await runDailyScan();
      }
    } catch {
      /* keep serving the catalogue */
    }
  }

  const uniqueEvidence = await countUniqueEvidence();
  return { uniqueEvidence, scan };
}
