import { createClient } from "@/lib/supabase/server";
import {
  getCategoryMeta,
  getRarityMeta,
  type InventoryItem,
  type InventoryResult,
} from "@/types/inventory";

/**
 * Data access สำหรับ Inventory (Phase 3B — read-only)
 * ---------------------------------------------------------------------------
 * - อ่าน `inventory_items` ของผู้ใช้ + join `item_definitions`
 * - RLS เป็นตัวบังคับสิทธิ์ (`inventory_items_read_own` / `item_definitions_read_active`)
 * - `.eq("user_id", userId)` เป็น defense-in-depth (ไม่รับ userId จาก client)
 * - ไม่มี insert/update/rpc ในไฟล์นี้โดยเจตนา (mutation อยู่ Phase 3C)
 */

type DefinitionRow = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  category: string;
  rarity: string;
  image_url: string | null;
  icon_url: string | null;
  sort_order: number;
  stackable: boolean;
  usable: boolean;
  tradable: boolean;
  metadata: unknown;
  created_at: string;
  updated_at: string;
  is_active: boolean;
};

type InventoryRow = {
  id: string;
  quantity: number;
  is_equipped: boolean;
  acquired_at: string;
  updated_at: string;
  item_definitions: DefinitionRow | DefinitionRow[] | null;
};

const INVENTORY_SELECT = `id, quantity, is_equipped, acquired_at, updated_at,
  item_definitions!inner (
    id, code, name, description, category, rarity, image_url, icon_url,
    sort_order, stackable, usable, tradable, metadata,
    created_at, updated_at, is_active
  )`;

function toMetadata(value: unknown): Record<string, unknown> {
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function toDefinition(row: DefinitionRow) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    category: getCategoryMeta(row.category).value,
    rarity: getRarityMeta(row.rarity).value,
    imageUrl: row.image_url,
    iconUrl: row.icon_url,
    sortOrder: Number(row.sort_order ?? 0),
    stackable: Boolean(row.stackable),
    usable: Boolean(row.usable),
    tradable: Boolean(row.tradable),
    metadata: toMetadata(row.metadata),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toInventoryItem(row: InventoryRow): InventoryItem | null {
  const definition = Array.isArray(row.item_definitions)
    ? (row.item_definitions[0] ?? null)
    : row.item_definitions;

  if (!definition || !definition.is_active) return null;

  return {
    id: row.id,
    quantity: Number(row.quantity ?? 0),
    isEquipped: Boolean(row.is_equipped),
    acquiredAt: row.acquired_at,
    updatedAt: row.updated_at,
    item: toDefinition(definition),
  };
}

/** อ่านไอเทมทั้งหมดของผู้ใช้ที่ล็อกอินอยู่ (RLS จำกัดเฉพาะแถวของตัวเอง) */
export async function getInventory(userId: string): Promise<InventoryResult> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("inventory_items")
    .select(INVENTORY_SELECT)
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) {
    return { ok: false, error: error.message };
  }

  const rows = (data ?? []) as unknown as InventoryRow[];
  const items = rows
    .map(toInventoryItem)
    .filter((item): item is InventoryItem => item !== null);

  return { ok: true, items };
}
