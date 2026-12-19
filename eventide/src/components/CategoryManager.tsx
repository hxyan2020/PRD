"use client";

import { useState } from "react";
import { CategoryIcon } from "./CategoryIcon";
import { IconKeyPicker } from "./IconKeyPicker";
import { NoteActions } from "./NoteActions";
import type { CategoryIconKey } from "@/lib/category-icons";
import type { CategoryRow } from "@/lib/types";

type Props = {
  categories: CategoryRow[];
  busy: boolean;
  onBusy: (v: boolean) => void;
  onError: (msg: string | null) => void;
  onToast: (msg: string) => void;
  onRefresh: () => Promise<void>;
};

export function CategoryManager({
  categories,
  busy,
  onBusy,
  onError,
  onToast,
  onRefresh,
}: Props) {
  const [catLabel, setCatLabel] = useState("");
  const [editingCat, setEditingCat] = useState<CategoryRow | null>(null);

  async function saveCategory() {
    if (!editingCat) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: editingCat.id,
          label: editingCat.label,
          slug: editingCat.slug,
          icon: editingCat.icon,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Category save failed.");
        return;
      }
      onToast("Category updated.");
      setEditingCat(null);
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

  async function addCategory() {
    if (!catLabel.trim()) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label: catLabel }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Category save failed.");
        return;
      }
      onToast("Category added.");
      setCatLabel("");
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

  async function deleteCategory(id: string) {
    if (!window.confirm("Delete this category? Open tasks will move to another category.")) return;
    onBusy(true);
    onError(null);
    try {
      const res = await fetch("/api/categories", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) {
        onError(json.error || "Could not delete category.");
        return;
      }
      onToast(json.message || "Category deleted.");
      if (editingCat?.id === id) setEditingCat(null);
      await onRefresh();
    } finally {
      onBusy(false);
    }
  }

  return (
    <div className="category-manager" id="categories">
      <ul className="manage-list category-manage-list">
        {categories.map((c) => (
          <li key={c.id}>
            {editingCat?.id === c.id ? (
              <div className="manage-edit">
                <input
                  value={editingCat.label}
                  onChange={(e) => setEditingCat({ ...editingCat, label: e.target.value })}
                  aria-label="Category label"
                />
                <input
                  value={editingCat.slug}
                  onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                  aria-label="Category slug"
                />
                <IconKeyPicker
                  value={editingCat.icon}
                  disabled={busy}
                  onChange={(icon: CategoryIconKey) =>
                    setEditingCat({ ...editingCat, icon })
                  }
                />
                <div className="cta-row">
                  <button
                    type="button"
                    className="btn-primary quiet"
                    disabled={busy}
                    onClick={() => void saveCategory()}
                  >
                    Save
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setEditingCat(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="manage-row">
                <div>
                  <p className="task-title category-inline">
                    <CategoryIcon icon={c.icon} slug={c.slug} />
                    {c.label}
                  </p>
                  <p className="task-meta">{c.slug}</p>
                </div>
                <NoteActions
                  busy={busy}
                  editLabel="Edit category"
                  removeLabel="Delete category"
                  onEdit={() => setEditingCat(c)}
                  onRemove={() => void deleteCategory(c.id)}
                />
              </div>
            )}
          </li>
        ))}
      </ul>

      <div className="manage-edit category-add">
        <input
          value={catLabel}
          onChange={(e) => setCatLabel(e.target.value)}
          placeholder="New category label"
          aria-label="New category label"
        />
        <button
          type="button"
          className="btn-primary"
          disabled={busy || !catLabel.trim()}
          onClick={() => void addCategory()}
        >
          Add category
        </button>
      </div>
    </div>
  );
}
