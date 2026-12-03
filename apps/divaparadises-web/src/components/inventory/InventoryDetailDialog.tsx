"use client";

import { Dialog } from "@base-ui/react/dialog";
import Image from "next/image";

import { RarityBadge } from "@/components/inventory/RarityBadge";
import { CloseIcon, GiftIcon } from "@/components/ui/icons";
import {
  canEquip,
  canUse,
  getCategoryMeta,
  type InventoryItem,
} from "@/types/inventory";

type InventoryDetailDialogProps = {
  item: InventoryItem | null;
  onClose: () => void;
};

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Asia/Bangkok",
});

/** key ที่เป็นพาธไฟล์ — ไม่ต้องแสดงใน metadata */
const HIDDEN_METADATA_KEYS = new Set(["asset", "icon", "image"]);

function formatDate(value: string | null): string {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? "—" : DATE_FORMAT.format(date);
}

function formatMetadataValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);

  try {
    return JSON.stringify(value);
  } catch {
    return "—";
  }
}

function getActionState(item: InventoryItem) {
  if (canUse(item)) {
    return { label: "Use", hint: "จะเปิดใช้งานใน Phase 3C" };
  }

  if (canEquip(item)) {
    return {
      label: item.isEquipped ? "Unequip" : "Equip",
      hint: "จะเปิดใช้งานใน Phase 3C",
    };
  }

  return { label: "View only", hint: "ไอเทมนี้ยังไม่มีคำสั่งใช้งาน" };
}

/** รายละเอียดไอเทม — modal ที่จัดการ focus/Esc ด้วย @base-ui/react/dialog */
export function InventoryDetailDialog({ item, onClose }: InventoryDetailDialogProps) {
  return (
    <Dialog.Root
      open={item !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-ink/85 backdrop-blur-sm" />

        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[90vh] w-[min(94vw,54rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border border-white/10 bg-ink-soft p-5 shadow-2xl focus:outline-none sm:p-6">
          {item ? <DialogContent item={item} /> : null}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function DialogContent({ item }: { item: InventoryItem }) {
  const category = getCategoryMeta(item.item.category);
  const imageSrc = item.item.imageUrl ?? item.item.iconUrl;
  const action = getActionState(item);
  const allMetadataEntries = Object.entries(item.item.metadata);
  const visibleMetadataEntries = allMetadataEntries.filter(
    ([key]) => !HIDDEN_METADATA_KEYS.has(key),
  );
  /** ถ้าซ่อนแล้วไม่เหลืออะไร ให้แสดงทั้งหมด (กันกรณี metadata มีแค่ path รูป) */
  const metadataEntries =
    visibleMetadataEntries.length > 0 ? visibleMetadataEntries : allMetadataEntries;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] uppercase tracking-[0.35em] text-brand-soft">
            {category.label} · {category.labelTh}
          </p>
          <Dialog.Title className="mt-1.5 truncate text-xl font-semibold tracking-tight text-paper">
            {item.item.name}
          </Dialog.Title>
          <p className="mt-1 font-mono text-[11px] text-muted">{item.item.code}</p>
        </div>

        <Dialog.Close
          aria-label="ปิดรายละเอียดไอเทม"
          className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/10 text-muted transition hover:border-brand/50 hover:text-paper focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:outline-none"
        >
          <CloseIcon className="size-4" />
        </Dialog.Close>
      </div>

      <div className="grid gap-5 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)]">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-black/30">
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={item.item.name}
              fill
              sizes="(max-width: 768px) 80vw, 220px"
              quality={72}
              className="object-cover"
            />
          ) : (
            <span className="grid size-full place-items-center text-brand-soft">
              <GiftIcon className="size-10" />
            </span>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <RarityBadge rarity={item.item.rarity} />
            <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-paper">
              จำนวน ×{item.quantity}
            </span>
            {item.isEquipped ? (
              <span className="rounded-full border border-gold/60 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-gold">
                Equipped
              </span>
            ) : null}
          </div>

          <p className="text-sm leading-relaxed text-muted">
            {item.item.description ?? "ยังไม่มีคำอธิบายสำหรับไอเทมนี้"}
          </p>

          <dl className="grid gap-2 text-xs sm:grid-cols-2">
            <DetailRow label="Category" value={`${category.label} (${category.labelTh})`} />
            <DetailRow label="Rarity" value={item.item.rarity} />
            <DetailRow label="Code" value={item.item.code} />
            <DetailRow label="Quantity" value={String(item.quantity)} />
            <DetailRow label="Usable" value={item.item.usable ? "ใช่" : "ไม่"} />
            <DetailRow label="Stackable" value={item.item.stackable ? "ใช่" : "ไม่"} />
            <DetailRow label="Tradable" value={item.item.tradable ? "ใช่" : "ไม่"} />
            <DetailRow label="Acquired" value={formatDate(item.acquiredAt)} />
            <DetailRow label="Item created" value={formatDate(item.item.createdAt)} />
            <DetailRow label="Item updated" value={formatDate(item.item.updatedAt)} />
          </dl>

          <div>
            <p className="text-[10px] uppercase tracking-[0.25em] text-muted">Metadata</p>
            {metadataEntries.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {metadataEntries.map(([key, value]) => (
                  <li
                    key={key}
                    className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] text-paper"
                  >
                    <span className="text-muted">{key}:</span>{" "}
                    {formatMetadataValue(value)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[11px] text-muted">— ไม่มี metadata —</p>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled
              title={action.hint}
              className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-gold via-amber-200 to-gold px-5 py-2.5 text-sm font-medium text-ink opacity-60"
            >
              {action.label}
            </button>
            <span className="text-[11px] text-muted">{action.hint}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-white/5 pb-1.5">
      <dt className="text-muted">{label}</dt>
      <dd className="truncate text-right text-paper">{value}</dd>
    </div>
  );
}

