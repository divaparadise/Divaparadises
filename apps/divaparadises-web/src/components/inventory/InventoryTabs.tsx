"use client";

import { useRef, type KeyboardEvent } from "react";

import { cn } from "@/lib/utils";
import {
  INVENTORY_CATEGORIES,
  type InventoryCategoryFilter,
} from "@/types/inventory";

type InventoryTabsProps = {
  value: InventoryCategoryFilter;
  onChange: (value: InventoryCategoryFilter) => void;
  counts: Record<InventoryCategoryFilter, number>;
  /** id ของ panel ที่ tabs ควบคุม (aria-controls) */
  panelId: string;
};

type TabItem = { value: InventoryCategoryFilter; label: string };

const TABS: readonly TabItem[] = [
  { value: "all", label: "All" },
  ...INVENTORY_CATEGORIES.map((category) => ({
    value: category.value,
    label: category.label,
  })),
];

/** แท็บหมวดหมู่ — tablist pattern พร้อมลูกศร ←/→/Home/End */
export function InventoryTabs({
  value,
  onChange,
  counts,
  panelId,
}: InventoryTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeIndex = Math.max(
    0,
    TABS.findIndex((tab) => tab.value === value),
  );

  function focusTab(index: number) {
    const next = TABS[index];

    if (!next) return;

    onChange(next.value);
    tabRefs.current[index]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        focusTab((activeIndex + 1) % TABS.length);
        break;
      case "ArrowLeft":
        event.preventDefault();
        focusTab((activeIndex - 1 + TABS.length) % TABS.length);
        break;
      case "Home":
        event.preventDefault();
        focusTab(0);
        break;
      case "End":
        event.preventDefault();
        focusTab(TABS.length - 1);
        break;
      default:
        break;
    }
  }

  return (
    <div
      role="tablist"
      aria-label="Inventory categories"
      aria-orientation="horizontal"
      onKeyDown={handleKeyDown}
      className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
    >
      {TABS.map((tab, index) => {
        const isActive = tab.value === value;
        const count = counts[tab.value] ?? 0;

        return (
          <button
            key={tab.value}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            role="tab"
            id={`inventory-tab-${tab.value}`}
            aria-selected={isActive}
            aria-controls={panelId}
            tabIndex={isActive ? 0 : -1}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none",
              isActive
                ? "border-brand/45 bg-brand/15 text-paper"
                : "border-white/10 bg-white/[0.03] text-muted hover:border-white/20 hover:text-paper",
            )}
          >
            {tab.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-[10px] tabular-nums",
                isActive ? "bg-white/10 text-paper" : "bg-white/5 text-muted",
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}
