import { Hero } from "@/components/Hero";
import { getCatalogueStats } from "@/lib/db";
import {
  ensureCatalogueFresh,
  ensureSeeded,
  getNextDailyScanAt,
} from "@/lib/scanner";

export const dynamic = "force-dynamic";

const EMPTY_STATS = {
  uniqueEvidence: 0,
  languageCount: 0,
  lastScanAt: null as string | null,
  lastSourcesScanned: 0,
  lastRelevantSourced: 0,
};

export default async function HomePage() {
  // Never let a scan/DB blip blank the home page into a 404/error shell.
  try {
    await ensureCatalogueFresh();
  } catch {
    try {
      await ensureSeeded();
    } catch {
      /* show empty hero rather than fail the route */
    }
  }

  const stats = await getCatalogueStats().catch(() => EMPTY_STATS);

  return (
    <Hero
      uniqueEvidence={stats.uniqueEvidence}
      languageCount={stats.languageCount}
      lastScanAt={stats.lastScanAt}
      nextScanAt={getNextDailyScanAt()}
      lastSourcesScanned={stats.lastSourcesScanned}
      lastCredibleCited={stats.lastRelevantSourced}
    />
  );
}
