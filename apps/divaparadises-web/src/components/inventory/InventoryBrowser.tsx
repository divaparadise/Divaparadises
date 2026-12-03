"use client";

import { useDeferredValue, useMemo, useState } from "react";

import { InventoryDetailDialog } from "@/components/inventory/InventoryDetailDialog";
import { InventoryEmptyState } from "@/components/inventory/InventoryEmptyState";
import { InventoryGrid } from "@/components/inventory/InventoryGrid";
import { InventoryTabs } from "@/components/inventory/InventoryTabs";
import { InventoryToolbar } from "@/components/inventory/InventoryToolbar";
import {
  getRarityMeta,
  type InventoryCategory,
  type InventoryCategoryFilter,
  type InventoryItem,
  type InventorySort,
  type ItemRarity,
  type ItemRarityFilter,
} from "@/types/inventory";

type InventoryBrowserProps = {
  items: InventoryItem[];
};

const PANEL_ID = "inventory-panel";

function matchesQuery(item: InventoryItem, query: string): boolean {
  const needle = query.trim().toLowerCase();

  if (!needle) return true;

  const nameTh =
    typeof item.item.metadata.name_th === "string" ? item.item.metadata.name_th : "";

  return [item.item.name, item.item.code, nameTh].some((value) =>
    value.toLowerCase().includes(needle),
  );
}

function buildCounts(items: InventoryItem[]): Record<InventoryCategoryFilter, number> {
  const counts: Record<InventoryCategoryFilter, number> = {
    all: items.length,
    gift: 0,
    badge: 0,
    collectible: 0,
    consumable: 0,
    novel: 0,
    music: 0,
    title: 0,
    ticket: 0,
    avatar: 0,
  };

  for (const item of items) {
    const key: InventoryCategory = item.item.category;
    counts[key] += 1;
  }

  return counts;
}

function compareItems(a: InventoryItem, b: InventoryItem, sort: InventorySort): number {
  switch (sort) {
    case "name-asc":
      return a.item.name.localeCompare(b.item.name);
    case "name-desc":
      return b.item.name.localeCompare(a.item.name);
    case "quantity":
      return b.quantity - a.quantity || a.item.name.localeCompare(b.item.name);
    case "newest":
      return new Date(b.acquiredAt).getTime() - new Date(a.acquiredAt).getTime();
    case "rarity":
    default: {
      const aRarity: ItemRarity = a.item.rarity;
      const bRarity: ItemRarity = b.item.rarity;
      const rankDiff = getRarityMeta(bRarity).rank - getRarityMeta(aRarity).rank;

      if (rankDiff !== 0) return rankDiff;
      if (a.item.sortOrder !== b.item.sortOrder) return a.item.sortOrder - b.item.sortOrder;

      return a.item.name.localeCompare(b.item.name);
    }
  }
}

/** ตัวจัดการสถานะทั้งหมดของหน้า Inventory (client component เดียว) */
export function InventoryBrowser({ items }: InventoryBrowserProps) {
  const [category, setCategory] = useState<InventoryCategoryFilter>("all");
  const [rarity, setRarity] = useState<ItemRarityFilter>("all");
  const [sort, setSort] = useState<InventorySort>("rarity");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const deferredQuery = useDeferredValue(query);

  const counts = useMemo(() => buildCounts(items), [items]);

  const visibleItems = useMemo(() => {
    return items
      .filter((item) => category === "all" || item.item.category === category)
      .filter((item) => rarity === "all" || item.item.rarity === rarity)
      .filter((item) => matchesQuery(item, deferredQuery))
      .sort((a, b) => compareItems(a, b, sort));
  }, [items, category, rarity, deferredQuery, sort]);

  const selectedItem = useMemo(
    () => items.find((item) => item.id === selectedId) ?? null,
    [items, selectedId],
  );

  const hasFilters = category !== "all" || rarity !== "all" || query.trim().length > 0;

  function clearFilters() {
    setCategory("all");
    setRarity("all");
    setQuery("");
  }

  return (
    <div className="flex flex-col gap-4">
      <InventoryTabs
        value={category}
        onChange={setCategory}
        counts={counts}
        panelId={PANEL_ID}
      />

      <InventoryToolbar
        query={query}
        onQueryChange={setQuery}
        rarity={rarity}
        onRarityChange={setRarity}
        sort={sort}
        onSortChange={setSort}
        resultCount={visibleItems.length}
        totalCount={items.length}
      />

      <div
        id={PANEL_ID}
        role="tabpanel"
        aria-labelledby={`inventory-tab-${category}`}
      >
        {visibleItems.length > 0 ? (
          <InventoryGrid items={visibleItems} onSelect={setSelectedId} />
        ) : (
          <InventoryEmptyState
            hasFilters={hasFilters}
            onClearFilters={clearFilters}
            totalItems={items.length}
          />
        )}
      </div>

      <InventoryDetailDialog
        item={selectedItem}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
