import { DataSourcesView } from "@/components/DataSourcesView";
import { dataSourceLanguageCoverage } from "@/lib/data/data-sources";
import { ensureSeeded } from "@/lib/scanner";
import { ensureSourceHealthFresh } from "@/lib/source-health";

export const dynamic = "force-dynamic";

export default async function SourcesPage() {
  await ensureSeeded();
  const sources = await ensureSourceHealthFresh();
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
