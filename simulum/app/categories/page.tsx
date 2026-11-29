import { CategoriesView } from "@/components/CategoriesView";
import { listCategories } from "@/lib/db";
import { ensureSeeded } from "@/lib/scanner";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  try {
    await ensureSeeded();
  } catch {
    /* empty categories grid is better than a failed route */
  }
  const categories = await listCategories().catch(() => []);
  return <CategoriesView categories={categories} />;
}
