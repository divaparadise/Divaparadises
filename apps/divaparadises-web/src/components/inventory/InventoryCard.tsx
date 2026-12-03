"use client";

import Image from "next/image";

import { RarityBadge } from "@/components/inventory/RarityBadge";
import { GiftIcon } from "@/components/ui/icons";
import { getCategoryMeta, type InventoryItem } from "@/types/inventory";

type InventoryCardProps = {
  item: InventoryItem;
  onSelect: (id: string) => void;
};

/** การ์ดไอเทม 1 ชิ้น — ทั้งใบเป็นปุ่มเดียว (เข้าถึงด้วยคีย์บอร์ดได้) */
export function InventoryCard({ item, onSelect }: InventoryCardProps) {
  const category = getCategoryMeta(item.item.category);
  const imageSrc = item.item.iconUrl ?? item.item.imageUrl;

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(item.id)}
        aria-haspopup="dialog"
        aria-label={`${item.item.name} — ${category.label} · ${item.quantity} ชิ้น`}
        className="group flex h-full w-full flex-col rounded-3xl border border-white/10 bg-surface/40 p-3 text-left transition hover:-translate-y-0.5 hover:border-brand/45 hover:bg-surface/70 focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
      >
        <span className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-white/5 bg-black/30">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={item.item.name}
              fill
              sizes="(max-width: 640px) 45vw, (max-width: 1280px) 22vw, 200px"
              quality={72}
              className="object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <span className="grid size-full place-items-center text-brand-soft">
              <GiftIcon className="size-8" />
            </span>
          )}

          {item.quantity > 1 ? (
            <span className="absolute right-2 bottom-2 rounded-full border border-white/15 bg-ink/85 px-2 py-0.5 text-[10px] font-semibold text-paper">
              ×{item.quantity}
            </span>
          ) : null}

          {item.isEquipped ? (
            <span className="absolute top-2 left-2 rounded-full border border-gold/60 bg-gold/15 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-gold">
              Equipped
            </span>
          ) : null}
        </span>

        <span className="mt-3 line-clamp-2 text-sm font-medium text-paper">
          {item.item.name}
        </span>

        <span className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
          <span className="truncate text-[10px] uppercase tracking-[0.2em] text-muted">
            {category.label}
          </span>
          <RarityBadge rarity={item.item.rarity} />
        </span>
      </button>
    </li>
  );
}
