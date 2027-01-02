"use client";

import { CATEGORY_ICON_KEYS, type CategoryIconKey } from "@/lib/category-icons";
import { CategoryIcon } from "./CategoryIcon";

type Props = {
  value: string;
  onChange: (icon: CategoryIconKey) => void;
  disabled?: boolean;
};

export function IconKeyPicker({ value, onChange, disabled }: Props) {
  return (
    <div className="icon-key-picker" role="listbox" aria-label="Category icon">
      {CATEGORY_ICON_KEYS.map((key) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            role="option"
            aria-selected={active}
            className={`icon-key-chip${active ? " active" : ""}`}
            disabled={disabled}
            title={key}
            onClick={() => onChange(key)}
          >
            <CategoryIcon icon={key} />
          </button>
        );
      })}
    </div>
  );
}
