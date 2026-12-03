"use client";

import { InventoryCard } from "@/components/inventory/InventoryCard";
import type { InventoryItem } from "@/types/inventory";

type InventoryGridProps = {
  items: InventoryItem[];
  onSelect: (id: string) => void;
};

/** กริดการ์ดไอเทม — 2 / 3 / 4 / 5 คอลัมน์ตามขนาดจอ */
export function InventoryGrid({ items, onSelect }: InventoryGridProps) {
  return (
    <ul
      role="list"
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5"
    >
      {items.map((item) => (
        <InventoryCard key={item.id} item={item} onSelect={onSelect} />
      ))}
    </ul>
  );
}
