import { redirect } from "next/navigation";
import { EvidenceDetail } from "@/components/EvidenceDetail";
import { getEvidenceBySlug, listEvidence } from "@/lib/db";
import { findRelatedEvidence } from "@/lib/related";
import { ensureCatalogueFresh, ensureSeeded } from "@/lib/scanner";

export const dynamic = "force-dynamic";

export default async function EvidenceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await ensureSeeded();
  let item = await getEvidenceBySlug(slug);

  // Ephemeral serverless DBs can miss a slug another instance listed —
  // refresh once, then soft-land on the catalogue instead of a hard 404.
  if (!item || item.status !== "published") {
    try {
      await ensureCatalogueFresh();
    } catch {
      /* ignore */
    }
    item = await getEvidenceBySlug(slug);
  }
  if (!item || item.status !== "published") {
    redirect("/evidence");
  }

  const catalogue = await listEvidence({ limit: 200 });
  const related = findRelatedEvidence(item, catalogue, 8);

  return <EvidenceDetail item={item} related={related} />;
}
