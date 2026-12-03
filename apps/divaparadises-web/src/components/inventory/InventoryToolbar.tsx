"use client";

import {
  INVENTORY_SORTS,
  ITEM_RARITIES,
  type InventorySort,
  type ItemRarityFilter,
} from "@/types/inventory";

type InventoryToolbarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  rarity: ItemRarityFilter;
  onRarityChange: (value: ItemRarityFilter) => void;
  sort: InventorySort;
  onSortChange: (value: InventorySort) => void;
  resultCount: number;
  totalCount: number;
};

const controlClassName =
  "h-10 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 text-sm text-paper transition focus-visible:border-brand/50 focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:outline-none";

/** แถบเครื่องมือ: ค้นหา · กรอง rarity · เรียงลำดับ + จำนวนผลลัพธ์ */
export function InventoryToolbar({
  query,
  onQueryChange,
  rarity,
  onRarityChange,
  sort,
  onSortChange,
  resultCount,
  totalCount,
}: InventoryToolbarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="min-w-0 flex-1">
          <label htmlFor="inventory-search" className="sr-only">
            ค้นหาไอเทม (ชื่อหรือรหัส)
          </label>
          <input
            id="inventory-search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="ค้นหาชื่อไอเทมหรือรหัส เช่น crown, gift_crown"
            autoComplete="off"
            className={controlClassName}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex sm:w-auto">
          <div>
            <label htmlFor="inventory-rarity" className="sr-only">
              กรองตาม rarity
            </label>
            <select
              id="inventory-rarity"
              value={rarity}
              onChange={(event) =>
                onRarityChange(event.target.value as ItemRarityFilter)
              }
              className={`${controlClassName} sm:w-40`}
            >
              <option value="all">Rarity: ทั้งหมด</option>
              {ITEM_RARITIES.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {entry.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="inventory-sort" className="sr-only">
              เรียงลำดับ
            </label>
            <select
              id="inventory-sort"
              value={sort}
              onChange={(event) => onSortChange(event.target.value as InventorySort)}
              className={`${controlClassName} sm:w-48`}
            >
              {INVENTORY_SORTS.map((entry) => (
                <option key={entry.value} value={entry.value}>
                  {entry.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <p aria-live="polite" className="text-xs text-muted">
        แสดง <span className="text-paper">{resultCount}</span> จาก{" "}
        <span className="text-paper">{totalCount}</span> รายการ
      </p>
    </div>
  );
}
