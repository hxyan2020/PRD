import { Hero } from "@/components/Hero";
import { getCatalogueStats } from "@/lib/db";
import { ensureCatalogueFresh, getNextDailyScanAt } from "@/lib/scanner";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureCatalogueFresh();
  const stats = await getCatalogueStats();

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
