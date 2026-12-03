/**
 * Inventory types & presentation constants (Phase 3B)
 * ---------------------------------------------------------------------------
 * - ค่าคงที่ต้องตรงกับ CHECK constraint ใน Supabase (category 9 · rarity 7)
 * - class สีใช้เฉพาะ token ที่มีใน src/app/tailwind.css (ไม่สร้าง token ใหม่)
 */

export type InventoryCategory =
  | "gift"
  | "badge"
  | "collectible"
  | "consumable"
  | "novel"
  | "music"
  | "title"
  | "ticket"
  | "avatar";

export type ItemRarity =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary"
  | "mythic"
  | "divine";

export type InventoryCategoryFilter = InventoryCategory | "all";
export type ItemRarityFilter = ItemRarity | "all";

export type InventorySort =
  | "rarity"
  | "name-asc"
  | "name-desc"
  | "quantity"
  | "newest";

export type CategoryMeta = {
  value: InventoryCategory;
  label: string;
  labelTh: string;
};

export type RarityMeta = {
  value: ItemRarity;
  label: string;
  rank: number;
  className: string;
  borderClassName: string;
  bgClassName: string;
};

export const INVENTORY_CATEGORIES: readonly CategoryMeta[] = [
  { value: "gift", label: "Gifts", labelTh: "ของขวัญ" },
  { value: "badge", label: "Badges", labelTh: "แบดจ์" },
  { value: "collectible", label: "Collectibles", labelTh: "ของสะสม" },
  { value: "consumable", label: "Consumables", labelTh: "ไอเทมใช้แล้วหมด" },
  { value: "novel", label: "Novels", labelTh: "นิยาย" },
  { value: "music", label: "Music", labelTh: "เพลง" },
  { value: "title", label: "Titles", labelTh: "ฉายา" },
  { value: "ticket", label: "Tickets", labelTh: "ตั๋ว" },
  { value: "avatar", label: "Avatars", labelTh: "อวตาร" },
];

export const ITEM_RARITIES: readonly RarityMeta[] = [
  {
    value: "common",
    label: "Common",
    rank: 1,
    className: "text-muted",
    borderClassName: "border-white/15",
    bgClassName: "bg-white/5",
  },
  {
    value: "uncommon",
    label: "Uncommon",
    rank: 2,
    className: "text-iri-mist",
    borderClassName: "border-iri-mist/45",
    bgClassName: "bg-iri-mist/10",
  },
  {
    value: "rare",
    label: "Rare",
    rank: 3,
    className: "text-iri-rose",
    borderClassName: "border-iri-rose/45",
    bgClassName: "bg-iri-rose/10",
  },
  {
    value: "epic",
    label: "Epic",
    rank: 4,
    className: "text-iri-orchid",
    borderClassName: "border-iri-orchid/55",
    bgClassName: "bg-iri-orchid/10",
  },
  {
    value: "legendary",
    label: "Legendary",
    rank: 5,
    className: "text-gold",
    borderClassName: "border-gold/60",
    bgClassName: "bg-gold/10",
  },
  {
    value: "mythic",
    label: "Mythic",
    rank: 6,
    className: "text-iri-violet",
    borderClassName: "border-iri-violet/60",
    bgClassName: "bg-iri-violet/10",
  },
  {
    value: "divine",
    label: "Divine",
    rank: 7,
    className: "text-iri-champagne",
    borderClassName: "border-iri-champagne/70",
    bgClassName: "bg-iri-champagne/10",
  },
];

export const INVENTORY_SORTS: readonly { value: InventorySort; label: string }[] = [
  { value: "rarity", label: "Sort: Rarity (สูง → ต่ำ)" },
  { value: "name-asc", label: "Sort: Name A–Z" },
  { value: "name-desc", label: "Sort: Name Z–A" },
  { value: "quantity", label: "Sort: Quantity (มาก → น้อย)" },
  { value: "newest", label: "Sort: Newest first" },
];

const FALLBACK_CATEGORY: CategoryMeta = {
  value: "collectible",
  label: "Item",
  labelTh: "ไอเทม",
};

const FALLBACK_RARITY: RarityMeta = ITEM_RARITIES[0] ?? {
  value: "common",
  label: "Common",
  rank: 1,
  className: "text-muted",
  borderClassName: "border-white/15",
  bgClassName: "bg-white/5",
};

export function getCategoryMeta(value: string): CategoryMeta {
  const found = INVENTORY_CATEGORIES.find((entry) => entry.value === value);

  return found ?? FALLBACK_CATEGORY;
}

export function getRarityMeta(value: string): RarityMeta {
  const found = ITEM_RARITIES.find((entry) => entry.value === value);

  return found ?? FALLBACK_RARITY;
}

export type InventoryItemDefinition = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  category: InventoryCategory;
  rarity: ItemRarity;
  imageUrl: string | null;
  iconUrl: string | null;
  sortOrder: number;
  stackable: boolean;
  usable: boolean;
  tradable: boolean;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export type InventoryItem = {
  id: string;
  quantity: number;
  isEquipped: boolean;
  acquiredAt: string;
  updatedAt: string;
  item: InventoryItemDefinition;
};

export type InventoryResult =
  | { ok: true; items: InventoryItem[] }
  | { ok: false; error: string };

/** ไอเทมที่ "ใช้ได้" ใน UI (ใช้/สวมใส่) — 3B แสดงสถานะเท่านั้น ยังไม่เรียก RPC */
export function canUse(item: InventoryItem): boolean {
  return item.item.usable && item.quantity > 0;
}

export function canEquip(item: InventoryItem): boolean {
  return (
    item.item.category === "badge" ||
    item.item.category === "title" ||
    item.item.category === "avatar"
  );
}
