import { DataSourcesView } from "@/components/DataSourcesView";
import {
  DATA_SOURCES,
  dataSourceLanguageCoverage,
} from "@/lib/data/data-sources";
import { ensureSeeded } from "@/lib/scanner";
import {
  ensureSourceHealthFresh,
  listDataSourcesWithHealth,
} from "@/lib/source-health";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  try {
    await ensureSeeded();
  } catch {
    /* still render the registered source list */
  }

  let sources;
  try {
    // Re-probe when many sources are unhealthy so probe URL fixes take effect.
    sources = await ensureSourceHealthFresh({ force: false });
  } catch {
    try {
      sources = await listDataSourcesWithHealth();
    } catch {
      sources = DATA_SOURCES.map((source) => ({
        ...source,
        health: {
          sourceId: source.id,
          status: "unknown" as const,
          httpStatus: null,
          latencyMs: null,
          checkedAt: new Date(0).toISOString(),
          lastSuccessAt: null,
          detail: "Health check unavailable",
        },
      }));
    }
  }

  const refreshedAtUtc =
    sources
      .map((s) => s.health.checkedAt)
      .filter((iso) => iso && new Date(iso).getTime() > 0)
      .sort()
      .at(-1) ?? new Date().toISOString();

  return (
    <DataSourcesView
      sources={sources}
      coverageLanguages={dataSourceLanguageCoverage()}
      refreshedAtUtc={refreshedAtUtc}
    />
  );
}
