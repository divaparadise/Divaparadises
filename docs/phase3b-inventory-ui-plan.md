# Phase 3B — Inventory UI: Analysis & Plan

> **สถานะ:** ⏳ รออนุมัติ (ยังไม่เขียนโค้ดแอป)
> **วันที่:** 2026-12-04 · **Route:** `/dashboard/inventory`
> **ขอบเขต:** UI เท่านั้น — **ไม่สร้างตารางใหม่ · ไม่แก้ schema · ไม่แก้ ledger · ไม่ทำ mutation**

---

## 1) เอกสารที่อ่านก่อนวางแผน

| เอกสารที่สั่งให้อ่าน | สถานะ |
|---|---|
| `README.md` | ✅ อ่าน (read-only ตามกฎ) |
| `PROJECT_CANON.md` | ✅ อ่าน |
| `CLINE_RULES.md` | ⚠️ **ไม่มีไฟล์นี้ในรีโป** → ใช้ `.agents/skills/prompt/CLINE_MASTER.md` + `AI_RULES.md` + `AI_AGENT_RULES.md` แทน |
| `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` | ✅ อ่าน (§12–§17, §23–§25) |
| `docs/inventory-item-canon.md` | ✅ อ่าน |
| `apps/divaparadises-web/AGENTS.md` | ✅ อ่าน (Next.js เวอร์ชันนี้มี breaking changes) |

**ข้อสังเกต:** `README.md` ยังไม่ถูกอัปเดต Phase 2D/3A (ห้ามแก้เอง — ต้องรอคำสั่ง "อนุมัติ" ตามกฎข้อ 2)

---

## 2) Current State (ตรวจจากโค้ด + DB จริง)

### 2.1 ข้อมูล (พร้อมใช้แล้ว — 3A apply แล้ว)

| ตาราง | สถานะ | สิทธิ์ของ `authenticated` |
|---|---|---|
| `item_definitions` | **20 แถว** (9 categories · 7 rarities) | SELECT เฉพาะ `is_active = true` |
| `inventory_items` | 0 แถว (ผู้ใช้จริงยังไม่มีของ) | SELECT เฉพาะ `user_id = auth.uid()` |
| `inventory_events` | 0 แถว | SELECT เฉพาะของตัวเอง |

- **ไม่มี write policy** → UI 3B อ่านอย่างเดียว (ถูกต้องตามขอบเขต)
- RPC ที่มี: `inventory_grant` / `inventory_consume` / `inventory_set_equipped` / `inventory_revoke` (จะใช้ใน 3C)

### 2.2 UI ที่มีอยู่ (ต้อง reuse ไม่สร้างซ้ำ)

| ของเดิม | ใช้ทำอะไรใน 3B |
|---|---|
| `components/dashboard/DashboardLayout.tsx` | shell + sidebar (ต้องเพิ่มเมนู `Inventory`) |
| `components/dashboard/DashboardHeader.tsx` | header (Welcome back + role + date) |
| `components/dashboard/SectionPlaceholder.tsx` | ตัวอย่างหน้า placeholder (ไม่ใช้ — 3B เป็นหน้าจริง) |
| `components/ui/button.tsx` (`@base-ui/react/button` + cva) | ปุ่มทุกแบบ |
| `components/ui/{card,input,label}.tsx` | ฟอร์ม/การ์ด |
| `components/ui/icons.tsx` | 11 ไอคอนเดิม (ยังไม่มี gift/inventory) |
| `components/motion/reveal.tsx` (`EASE_OUT`) | animation ตอน reveal การ์ด |
| `lib/supabase/server.ts` (`createClient`) · `session.ts` (`getCurrentUser`) | อ่านข้อมูลฝั่ง server |
| `lib/supabase/profile.ts` / `roles.ts` | pattern การเขียน data-access (จะทำตามแบบเดียวกัน) |
| `@base-ui/react/dialog` | มีใน dependency (ใช้ทำ modal ที่ accessible) |

### 2.3 ข้อจำกัดของ Next 16 ที่ต้องออกแบบให้สอดคล้อง

- `next.config.ts` เปิด **`cacheComponents: true`** → หน้าอ่าน cookie/session ต้องอยู่ใน `<Suspense>` (มีแบบอย่างที่ `app/dashboard/page.tsx`)
- หน้า `/notes` ใช้ `export const instant = false` เมื่ออ่าน runtime data แบบ blocking — 3B จะใช้ `<Suspense>` + async component (เหมือน dashboard)
- `images.qualities = [72, 75, 90]` → ต้องระบุ quality ที่อยู่ในลิสต์เท่านั้น
- React 19 + React Compiler เปิด → หลีกเลี่ยง pattern ที่ compiler ตีความไม่ได้ (เช่น mutation ระหว่าง render)
- Lint rule ที่เคยชน: `react-hooks/set-state-in-effect` → ต้องไม่ sync state ใน effect (ใช้ derived state)

---

## 3) Problem Statement

ผู้ใช้ยังไม่มีที่ดู "ของที่ตัวเองมี" — ข้อมูลถูกต้องอยู่ใน `inventory_items` + `item_definitions` แล้ว แต่ไม่มีหน้าจอให้ค้นหา/กรอง/ดูรายละเอียด
**เป้าหมาย 3B:** หน้า `/dashboard/inventory` ที่ใช้งานได้จริง ครอบคลุม 11 ข้อกำหนด (แสดงผล · tabs · search · filter · sort · modal · actions · empty · responsive · a11y · loading)

---

## 4) Recommended Solution (สรุปสถาปัตยกรรม)

```text
/dashboard/inventory (Server Component)
    ├─ getCurrentUser()              → ไม่มี session → redirect /login
    ├─ getInventoryItems(user.id)    → Supabase (RLS เป็นตัวบังคับสิทธิ์)
    └─ <InventoryBrowser items=… />  (Client Component เดียว)
            ├─ Tabs (category)
            ├─ Toolbar (search + rarity + sort)
            ├─ Grid (cards)
            ├─ Detail modal (@base-ui/react/dialog)
            └─ Empty state / Skeleton
```

**เหตุผลที่ทำ filtering ฝั่ง client**
- ของต่อผู้ใช้อยู่ในระดับสิบ–ร้อยรายการ (V1) · การกรองในหน่วยความจำเร็วกว่า round-trip
- ไม่ต้องเพิ่ม API route / ไม่ต้องแตะ RPC (ตรงตาม "UI only")
- เมื่อข้อมูลโต → เพิ่ม pagination/ฝั่ง server ได้ใน 3B.1 โดยไม่รื้อ UI

**ไม่ทำใน 3B:** `use` / `equip` จริง (จะทำ 3C) · เพิ่มตาราง · แก้ RLS · API routes

---

## 5) Feature Plan — map 11 ข้อกำหนด → คอมโพเนนต์

| # | ข้อกำหนด | ส่วนที่รับผิดชอบ | รายละเอียด |
|---|---|---|---|
| 1 | Inventory Page (icon/name/category/rarity/qty) | `InventoryCard` | การ์ด 1 ไอเทม: icon → fallback image → placeholder, ชื่อ, badge category, badge rarity, `×N` |
| 2 | Category Tabs (All + 9) | `InventoryTabs` | `role="tablist"` + roving tabindex + ลูกศร ←/→ + `aria-selected` · scroll แนวนอนบนจอเล็ก |
| 3 | Search (name/code) | `InventoryToolbar` | `<input type="search">` + `useDeferredValue` (พิมพ์ลื่น) · ค้นทั้ง `name`, `code`, `metadata.name_th` |
| 4 | Filters (category, rarity) | `InventoryToolbar` + `InventoryTabs` | category มาจาก tabs · rarity = `<select>` (มี "ทั้งหมด" + 7 ระดับ) |
| 5 | Sorting (A-Z, Z-A, rarity, qty, newest) | `InventoryToolbar` | `<select>` 5 แบบ · ค่าเริ่มต้น: rarity สูง→ต่ำ แล้ว sort_order |
| 6 | Detail Modal | `InventoryDetailDialog` | `@base-ui/react/dialog` (focus trap + Esc + aria) แสดง icon/image/name/code/category/rarity/description/quantity/metadata/created/updated |
| 7 | Actions (Use/Equip/View/Disabled) | `InventoryActionBar` | logic ด้านล่าง — **3B = แสดงสถานะ ไม่เรียก RPC** |
| 8 | Empty State | `InventoryEmptyState` | "No items found." + คำอธิบาย + ปุ่ม "ล้างตัวกรอง" (แสดงเมื่อมี filter) |
| 9 | Responsive | ทุกคอมโพเนนต์ | grid 2 → 3 → 4 → 5 คอลัมน์ · toolbar ซ้อนแนวตั้งบนมือถือ |
| 10 | Accessibility | ทุกคอมโพเนนต์ | tablist pattern · dialog aria · `aria-live` แจ้งจำนวนผล · focus-visible ring · ปุ่มมี `aria-label` |
| 11 | Loading States | `InventorySkeleton` | `animate-pulse` การ์ด 12 ช่อง + toolbar แบบ ghost (ใช้เป็น `<Suspense fallback>` และ `loading.tsx`) |

### 5.1 Action logic (UI-only)

| เงื่อนไข | ปุ่มที่แสดง | สถานะ 3B |
|---|---|---|
| `usable = true` และ `quantity > 0` | **Use** | disabled + title `"จะเปิดใช้งานใน Phase 3C"` |
| `category in (badge, title, avatar)` | **Equip** / **Equipped** (ถ้า `is_equipped`) | disabled (3C) |
| อื่น ๆ | **View** | เปิด modal ได้จริง ✅ |
| `item_definitions.image_url IS NULL` | ปุ่ม View + placeholder icon | ทำงานได้ ✅ |

> ไม่มี optimistic update / ไม่มี mutation call ใด ๆ ใน 3B (ไม่มีทางที่ข้อมูลจะเพี้ยน)

---

## 6) Technical Plan

### 6.1 Types — `src/types/inventory.ts` (ใหม่)

```ts
export type InventoryCategory =
  | "gift" | "badge" | "collectible" | "consumable"
  | "novel" | "music" | "title" | "ticket" | "avatar";

export type ItemRarity =
  | "common" | "uncommon" | "rare" | "epic"
  | "legendary" | "mythic" | "divine";

export type InventoryItem = {
  id: string;                 // inventory_items.id
  quantity: number;
  isEquipped: boolean;
  acquiredAt: string;
  updatedAt: string;
  item: {
    id: string; code: string; name: string; description: string | null;
    category: InventoryCategory; rarity: ItemRarity;
    imageUrl: string | null; iconUrl: string | null;
    sortOrder: number; stackable: boolean; usable: boolean; tradable: boolean;
    metadata: Record<string, unknown>;
    createdAt: string; updatedAt: string;
  };
};

export type InventorySortKey = "name-asc" | "name-desc" | "rarity" | "quantity" | "newest";
export type InventoryFilter = { category: InventoryCategory | "all"; rarity: ItemRarity | "all"; query: string; sort: InventorySortKey };
```

**ค่าคงที่ที่ใช้ร่วม UI:** `INVENTORY_CATEGORIES` (9 + label ไทย/อังกฤษ), `RARITY_ORDER` (map 7 ระดับ → ตัวเลข), `RARITY_STYLES` (token สีตาม canon §3)

### 6.2 Data access — `src/lib/supabase/inventory.ts` (ใหม่, read-only)

```ts
export async function getInventoryItems(userId: string): Promise<InventoryItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inventory_items")
    .select(`id, quantity, is_equipped, acquired_at, updated_at,
             item_definitions!inner ( id, code, name, description, category, rarity,
               image_url, icon_url, sort_order, stackable, usable, tradable,
               metadata, created_at, updated_at, is_active )`)
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (error) return [];
  return (data ?? []).filter((row) => row.item_definitions?.is_active).map(toInventoryItem);
}
```

- RLS บังคับ `user_id = auth.uid()` อยู่แล้ว — `.eq("user_id", userId)` เป็น defense-in-depth
- `item_definitions!inner` + filter `is_active` = ของที่ถูก retire จะไม่แสดง (ตรงตาม canon §6)
- **ห้าม** ใช้ service role ในเส้นทางนี้ (ผู้ใช้ต้องเห็นเฉพาะของตัวเอง)

### 6.3 State (client) — `InventoryBrowser`

```text
filters: { category, rarity, query, sort }      // useState (ไม่ sync กับ URL ใน 3B)
selectedId: string | null                        // เปิด/ปิด dialog
items: derived (props) → useMemo filter+sort     // ไม่ setState ใน effect
resultCount → aria-live="polite"
```

- ใช้ **derived state** ล้วน → หลีกเลี่ยง lint rule `react-hooks/set-state-in-effect`
- `useDeferredValue(query)` สำหรับค้นหา (ไม่ทำให้พิมพ์หน่วง)
- ไม่มี `useEffect` ใน 3B ยกเว้นการคืน focus ให้การ์ดหลังปิด dialog (ทำใน handler แทนได้)

### 6.4 Page — `src/app/dashboard/inventory/page.tsx`

```tsx
export const metadata = { title: "Inventory — DIVAPARADISES", description: "คลังไอเทมของคุณ" };

export default function InventoryPage() {
  return (
    <Suspense fallback={<InventorySkeleton />}>
      <InventoryContent />
    </Suspense>
  );
}

async function InventoryContent() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [profile, role, items] = await Promise.all([...]);
  return (
    <DashboardLayout activePath="/dashboard/inventory" header={<DashboardHeader … />}>
      <InventoryBrowser items={items} />
    </DashboardLayout>
  );
}
```

- ใช้ `Promise.all` เพื่อลด waterfall (profile · role · items)
- เพิ่ม `app/dashboard/inventory/loading.tsx` (ใช้ `InventorySkeleton` ตัวเดียวกัน)

---

## 7) UI / UX Design

### 7.1 Layout (desktop ≥ lg)

```text
┌ Header (Welcome back · role · date) ───────────────────────────────┐
├ Page title "Inventory" + summary (N items · M categories) ────────┤
├ Tabs: All | Gifts | Badges | Collectibles | Consumables | … ────────┤
├ Toolbar: [search……………] [rarity ▾] [sort ▾] [result count] ────────┤
├ Grid: 5 คอลัมน์ (≥xl) / 4 (lg) / 3 (md) / 2 (mobile) ──────────────┤
└ Footer ของแพลตฟอร์ม (มาจาก layout เดิม) ───────────────────────────┘
```

- การ์ด: icon area `aspect-square` · ชื่อตัด 2 บรรทัด (`line-clamp-2`)
- Modal: 2 คอลัมน์บน desktop (ภาพซ้าย · ข้อมูลขวา) → คอลัมน์เดียวบนมือถือ

### 7.2 Visual tokens (ใช้ของเดิมทั้งหมด — ไม่สร้าง token ใหม่)

| องค์ประกอบ | token |
|---|---|
| พื้นหลังการ์ด | `rounded-3xl border border-white/10 bg-surface/40` |
| hover | `hover:border-brand/45 hover:bg-surface/70` + `-translate-y-0.5` |
| ตัวอักษรหลัก / รอง | `text-paper` / `text-muted` |
| เน้น (gold) | `text-gold` · `bg-gradient-to-r from-gold via-amber-200 to-gold` |
| rarity | common→`text-muted` · uncommon→`text-iri-mist` · rare→`text-iri-rose` · epic→`text-iri-orchid` · legendary→`text-gold` · mythic→`text-iri-violet` · divine→`text-iri-champagne` |
| focus ring | `focus-visible:ring-2 focus-visible:ring-gold/60` |

### 7.3 Responsive matrix

| breakpoint | grid | tabs | toolbar |
|---|---|---|---|
| < sm | 2 คอลัมน์ | scroll แนวนอน | ซ้อน 3 แถวเต็มความกว้าง |
| sm–md | 3 | scroll | search เต็มแถว + ตัวกรอง 2 คอลัมน์ |
| md–lg | 4 | wrap | แถวเดียว (search ยืด) |
| ≥ lg | 5 | wrap | แถวเดียว |

### 7.4 Accessibility checklist (จะทดสอบจริง)

- [ ] Tab ไปถึง tabs → ←/→ เปลี่ยน tab · `aria-selected` ถูกต้อง · roving tabindex
- [ ] `Enter/Space` เปิด modal · `Esc` ปิด · focus กลับไปที่การ์ดเดิม
- [ ] ปุ่ม icon-only มี `aria-label` ทุกตัว
- [ ] จำนวนผลประกาศผ่าน `aria-live="polite"`
- [ ] ตัวอักษรขั้นต่ำ 12px · คอนทราสต์ ≥ 4.5:1 บนพื้น `ink`
- [ ] ไม่มี `div onClick` — ใช้ `<button>`/`<select>`/`<input>`
- [ ] รูปทุกตัวมี `alt` = ชื่อไอเทม

---

## 8) Database Impact

| รายการ | ผล |
|---|---|
| ตารางใหม่ | **ไม่มี** |
| แก้ schema / constraint | **ไม่มี** |
| แก้ RLS / grant | **ไม่มี** |
| แก้ ledger / RPC | **ไม่มี** |
| Query ที่เพิ่ม | 1 query ต่อ page load (`inventory_items` + join `item_definitions`) ใช้ index `inventory_items_user_idx` |

> 3B เป็น read-only 100% → ไม่ต้อง backup/migration · rollback = revert ไฟล์โค้ด

---

## 9) Security Impact

| ประเด็น | มาตรการ |
|---|---|
| Cross-user data leak | RLS `inventory_items_read_own` + `.eq("user_id", user.id)` (defense in depth) |
| Client ปลอม userId | page ใช้ `user.id` จาก session เท่านั้น |
| Service key หลุดถึง client | ไม่ใช้ `SUPABASE_SECRET_KEY` ในเส้นทางนี้ |
| Mutation โดยไม่ตั้งใจ | ไม่มี `.insert/.update/.rpc` ใน 3B |
| XSS จาก metadata/description | React text node (ไม่ใช้ `dangerouslySetInnerHTML`) |
| ข้อมูลที่ retire | filter `is_active = true` ทั้ง RLS และชั้นแอป |
| ค่า enum แปลกปลอม | UI มี fallback label/style |

---

## 10) Deployment Impact

| รายการ | ผล |
|---|---|
| Env ใหม่ / Dependency ใหม่ / Asset ใหม่ | **ไม่มี** (`@base-ui/react/dialog`, `next/image`, framer-motion มีอยู่) |
| Build | `npm run verify` ต้อง 0 |
| Bundle | client component ชุดเดียว ~15–25 KB gzip (ประเมิน) |
| Vercel | deploy ปกติ ไม่มี config change |

---

## 11) Testing Strategy

| # | การทดสอบ | เกณฑ์ผ่าน |
|---|---|---|
| T1 | `npm run verify` | exit 0 (db:validate · lint · build · tsc) |
| T2 | `/dashboard/inventory` ไม่ล็อกอิน | **307** → `/auth/login?from=%2Fdashboard%2Finventory` |
| T3 | `/dashboard/inventory` (session จริง) | **200** · tabs ครบ 10 (All + 9) |
| T4 | ผู้ใช้ยังไม่มีของ | empty state ปรากฏ · ไม่มี error |
| T5 | Grant ตัวอย่าง 6 ชิ้น (owner ผ่าน RPC) | การ์ดแสดง icon/name/category/rarity/qty ถูกต้อง |
| T6 | Search "crown" / "gift_crown" | เจอตรงกัน (ค้นด้วย code ได้) |
| T7 | Filter rarity = legendary + tab Gifts | เฉพาะ gift ที่ legendary |
| T8 | Sort ทั้ง 5 แบบ | ลำดับเปลี่ยนถูกต้อง |
| T9 | เปิด modal | ครบทุกฟิลด์ · Esc ปิด |
| T10 | Keyboard only | เข้าถึงทุก control ด้วย Tab/ลูกศร/Enter |
| T11 | Responsive 375 / 768 / 1440 | ไม่มี overflow แนวนอน |
| T12 | Screenshot | desktop + mobile + modal → `docs/screenshots/` |
| T13 | Regression | `/dashboard` · `/profile` · `/notes` ยัง 200 |

---

## 12) Files To Change

### ไฟล์ใหม่ (12)
| ไฟล์ | หน้าที่ |
|---|---|
| `src/types/inventory.ts` | types + constants (category/rarity/sort/style) |
| `src/lib/supabase/inventory.ts` | `getInventoryItems()` read-only + mapper |
| `src/app/dashboard/inventory/page.tsx` | server page + Suspense |
| `src/app/dashboard/inventory/loading.tsx` | skeleton ระหว่างโหลด |
| `src/components/inventory/InventoryBrowser.tsx` | client orchestrator (state) |
| `src/components/inventory/InventoryTabs.tsx` | tablist + keyboard |
| `src/components/inventory/InventoryToolbar.tsx` | search + rarity + sort |
| `src/components/inventory/InventoryGrid.tsx` | grid + empty state switch |
| `src/components/inventory/InventoryCard.tsx` | การ์ดไอเทม |
| `src/components/inventory/InventoryDetailDialog.tsx` | modal (`@base-ui/react/dialog`) |
| `src/components/inventory/InventoryEmptyState.tsx` | empty state |
| `src/components/inventory/InventorySkeleton.tsx` | skeleton |
| `src/components/inventory/RarityBadge.tsx` | badge rarity (ใช้ร่วมการ์ด/modal) |

> 12–13 ไฟล์ (แยกย่อยเพื่อรีวิวง่าย)

### ไฟล์แก้ (2)
| ไฟล์ | การเปลี่ยนแปลง | ความเสี่ยง |
|---|---|---|
| `src/components/dashboard/DashboardLayout.tsx` | `NAV_ITEMS` +1 (`Inventory → /dashboard/inventory`) | ต่ำ |
| `src/components/ui/icons.tsx` | เพิ่ม `GiftIcon` (inline SVG สไตล์เดิม) | ต่ำ |
| `src/components/dashboard/QuickActions.tsx` | เพิ่ม `soon?: boolean` + รายการ Inventory (ถ้าอนุมัติ D3B-4b) | ต่ำ |

### ไม่แตะ
`README.md` · `src/app/api/**` · `src/lib/supabase/{profile,roles,server}.ts` · SQL ทั้งหมด · `.env*` · workflows

---

## 13) Risks & Mitigations

| # | ความเสี่ยง | ระดับ | มาตรการ |
|---|---|---|---|
| R1 | `@base-ui/react/dialog` behavior ต่างจากที่คาด | กลาง | spike 1 ไฟล์ก่อน · ถ้าไม่ผ่านใช้ native `<dialog>` (ไม่เพิ่ม dependency) |
| R2 | รูป 300–480 KB × 20 → โหลดช้า | กลาง | `sizes` ชัด + `quality={72}` (อยู่ใน allowlist) + lazy |
| R3 | React Compiler + setState ใน effect (lint) | ต่ำ | derived state เท่านั้น (§6.3) |
| R4 | ข้อมูลจริง 0 แถว → ทดสอบ UI ไม่ได้ | สูง (QA) | ขออนุมัติ grant ตัวอย่าง (D3B-7) |
| R5 | ชื่อ category ไทยยาวเกินการ์ด | ต่ำ | ใช้ label อังกฤษบนการ์ด + ไทยใน modal |
| R6 | `cacheComponents` ทำหน้า static | ต่ำ | หน้าใช้ `cookies()` → dynamic + `<Suspense>` |

---

## 14) Open Decisions (ต้องอนุมัติก่อน implement)

| # | คำถาม | ตัวเลือก | ค่าแนะนำ |
|---|---|---|---|
| **D3B-1** | การกรองทำที่ไหน | (a) client-side · (b) server-side + pagination | **(a)** |
| **D3B-2** | Modal | (a) `@base-ui/react/dialog` · (b) native `<dialog>` | **(a)** ถ้า spike ผ่าน |
| **D3B-3** | ปุ่ม Use/Equip | (a) แสดงแต่ disabled · (b) mutation จริง | **(a)** (mutation = 3C) |
| **D3B-4** | เมนู Inventory | (a) sidebar · (b) sidebar + QuickActions | **(b)** |
| **D3B-5** | URL state | (a) local state · (b) sync query params | **(a)** (ทำ (b) ใน 3B.1) |
| **D3B-6** | แสดง `metadata` | (a) ทั้งหมด · (b) เฉพาะ key ที่รู้จัก | **(a)** ตัด key รูปออก |
| **D3B-7** | ข้อมูลทดสอบ | (a) grant 6 ไอเทมเก็บไว้ · (b) grant แล้ว revoke · (c) ไม่ grant | **(a)** |

---

## 15) Validation Checklist

- [ ] `npm run verify` = 0
- [ ] T2–T13 ผ่านครบ
- [ ] ไม่มีไฟล์ SQL / schema / RLS เปลี่ยนแปลง
- [ ] ไม่มี `dangerouslySetInnerHTML` · ไม่มี service key ฝั่ง client
- [ ] screenshot 3 รูปใน `docs/screenshots/`
- [ ] work-log append (🧪) → รอผู้ใช้ยืนยัน → ✅

---

## 16) Next Step

**รอคำสั่ง:** `อนุมัติแผน 3B` (หรือแก้ D3B-1…D3B-7)

ลำดับที่จะ implement: types → data access → components → page → nav → `npm run verify` → ทดสอบ/เก็บ screenshot → รายงาน (ยังไม่ commit / ไม่ push)

---

## 17) ✅ IMPLEMENTED — Phase 3B Inventory UI (2026-12-04)

> อนุมัติด้วย acceptance checklist (23 ข้อ) · ค่า default ของ D3B-1…D3B-7 ตามที่แนะนำ

### 17.1 ไฟล์ที่สร้าง (13)

| ไฟล์ | หน้าที่ |
|---|---|
| `src/types/inventory.ts` | 9 categories · 7 rarities · sort keys · `RARITY_*` styles · helpers |
| `src/lib/supabase/inventory.ts` | `getInventory()` read-only (join `item_definitions!inner`) + mapper |
| `src/app/dashboard/inventory/page.tsx` | server page + Suspense + header/summary |
| `src/app/dashboard/inventory/loading.tsx` | route-level skeleton |
| `src/app/dashboard/inventory/error.tsx` | route error boundary (client) |
| `src/components/inventory/InventoryBrowser.tsx` | state orchestrator (filters/search/sort/selected) |
| `src/components/inventory/InventoryTabs.tsx` | tablist + ←/→/Home/End + counts |
| `src/components/inventory/InventoryToolbar.tsx` | search + rarity + sort + `aria-live` count |
| `src/components/inventory/InventoryGrid.tsx` | responsive grid 2/3/4/5 |
| `src/components/inventory/InventoryCard.tsx` | การ์ด (image/name/category/rarity/qty/equipped) |
| `src/components/inventory/InventoryDetailDialog.tsx` | modal `@base-ui/react/dialog` |
| `src/components/inventory/InventoryEmptyState.tsx` | empty state + clear filters |
| `src/components/inventory/InventoryErrorState.tsx` | error state (role="alert" + retry) |
| `src/components/inventory/InventorySkeleton.tsx` | skeleton (`animate-pulse`) |
| `src/components/inventory/RarityBadge.tsx` | badge rarity |

### 17.2 ไฟล์ที่แก้ (3)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `src/components/dashboard/DashboardLayout.tsx` | +เมนู `Inventory` (หลัง Profile) |
| `src/components/ui/icons.tsx` | +`GiftIcon` |
| `src/components/dashboard/QuickActions.tsx` | +`soon?: boolean` + รายการ Inventory (ป้าย "New") |

### 17.3 ผลทดสอบ (รันจริง)

| # | การทดสอบ | ผล |
|---|---|---|
| V1 | `npm run verify` (db:validate · lint · build · tsc) | ✅ exit 0 (3 รอบ: ระหว่างพัฒนา, หลังปรับ, final) |
| V2 | `/dashboard/inventory` ไม่ล็อกอิน | ✅ **307** |
| V3 | `/dashboard/inventory` session จริง | ✅ **200** |
| V4 | tabs | ✅ 10 แท็บ (All + 9) แสดงครบ |
| V5 | tab Gifts | ✅ 6 → **2** การ์ด |
| V6 | search "crown" | ✅ **1** การ์ด |
| V7 | rarity = legendary | ✅ **3** การ์ด |
| V8 | sort name-asc / name-desc / quantity / rarity | ✅ Crown → Welcome Gift → Energy Potion → Crown |
| V9 | modal | ✅ เปิดได้ · มี Code/Metadata/Acquired/Quantity/Category/Rarity · ปุ่ม "View only" (disabled) |
| V10 | Esc ปิด modal | ✅ |
| V11 | empty state (แท็บ Novels ว่าง) | ✅ "No items found." + ปุ่มล้างตัวกรอง |
| V12 | clear filters | ✅ กลับมา **6** การ์ด |
| V13 | loading state | ✅ streamed HTML มี `animate-pulse` + "กำลังโหลดคลังไอเทม…" (Suspense fallback) |
| V14 | error state | ✅ `role="alert"` + ข้อความ + ปุ่ม "ลองอีกครั้ง" (ทดสอบด้วยหน้า preview ชั่วคราวแล้วลบทิ้ง) |
| V15 | responsive desktop 1440 | ✅ 5 คอลัมน์ · ไม่มี overflow |
| V16 | responsive tablet 768 | ✅ 4 คอลัมน์ · ไม่มี overflow |
| V17 | responsive mobile 390 | ✅ 2 คอลัมน์ · ไม่มี overflow |
| V18 | DB schema | ✅ ไม่เปลี่ยน (7 ตาราง · 3 policies · 6 functions · 26 constraints) |
| V19 | inventory ACL | ✅ `authenticated` = SELECT เท่านั้น · ไม่มี `anon` |
| V20 | RLS | ✅ เปิดทั้ง 3 ตาราง (policy เดิม ไม่แก้) |
| V21 | RPC | ✅ 6 ฟังก์ชัน · ACL เดิม |
| V22 | ข้อมูลไม่เพี้ยน | ✅ 20 definitions · 6 owned · 6 events · **ledger_sum 8 = owned_qty 8** |
| V23 | ตารางอื่น | ✅ profiles 2 · roles 3 · user_roles 3 · notes 3 (เท่าเดิม) |
| V24 | canon | ✅ UI ใช้ 9 categories + 7 rarities ตรง CHECK ของ DB |

### 17.4 Screenshots

`docs/screenshots/inventory-desktop.png` · `inventory-tablet.png` · `inventory-mobile.png` · `inventory-modal.png` · `inventory-error-state.png`

### 17.5 หมายเหตุ / WARNING

- **Demo data:** grant 6 ไอเทมให้ owner เพื่อ QA (D3B-7a) — ยังอยู่ในคลังจริง (`inventory_items` 6 แถว, ledger 6 events) · ถอดได้ด้วย `inventory_revoke`
- **`error.tsx`** (route boundary) ยังไม่ถูก trigger ด้วย fault จริง — ทดสอบเฉพาะ in-page error state
- **URL state** ยังไม่ sync query params (D3B-5a)
- **Filter ฝั่ง client** — เหมาะกับข้อมูลระดับสิบ–ร้อย; ถ้าโตเกิน ~500 แถวควรเพิ่ม pagination ฝั่ง server
- **Use / Equip** แสดงแบบ disabled (mutation = Phase 3C)




