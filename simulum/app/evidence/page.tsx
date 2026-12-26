import { EvidenceCatalogue } from "@/components/EvidenceCatalogue";
import { countUniqueEvidence, listEvidence } from "@/lib/db";
import { ensureSeeded } from "@/lib/scanner";

export const dynamic = "force-dynamic";

export default async function EvidencePage() {
  try {
    await ensureSeeded();
  } catch {
    /* empty catalogue is better than a failed route */
  }
  const [evidence, total] = await Promise.all([
    listEvidence({ limit: 100 }).catch(() => []),
    countUniqueEvidence().catch(() => 0),
  ]);

  return <EvidenceCatalogue evidence={evidence} total={total} />;
}
