# Phase 3 — Inventory Foundation (Analysis Only)

> สถานะ: **⏳ วิเคราะห์เท่านั้น** — ยังไม่แก้ฐานข้อมูล ยังไม่ implement ยังไม่ commit
> วันที่: 2026-12-04 · อ้างอิง: `PROJECT_CANON.md` · `AI_RULES.md` · `docs/work-log.md`

---

## 1) สถานะจริงของระบบ ณ วันวิเคราะห์ (ตรวจจาก DB จริง)

### 1.1 ตารางใน `public`

| ตาราง | คอลัมน์ | หมายเหตุ |
|---|---|---|
| `notes` | 2 | ตารางตัวอย่างจาก Supabase guide (⚠️ grant กว้าง — ดู §7) |
| `profiles` | 19 | `id, username, account_name, avatar_initials, phone_number, gender, country, country_name, created_at, avatar_url, bio, updated_at, display_name, cover_url, date_of_birth, date_of_birth_visibility, level, exp, points` |
| `roles` | 8 | `code, label, level, is_staff, description, …` |
| `user_roles` | 5 | `user_id, role_id, granted_by, granted_at` (M2M) |

**ยังไม่มีตารางใดเกี่ยวกับ inventory / item / warehouse เลย**

### 1.2 ฟังก์ชันที่มีอยู่ (public)

`check_username_available` · `current_role_level` · `has_role_level` · `is_owner` · `is_staff` · `admin_set_user_role` · `admin_revoke_user_role` · `handle_new_user` · `on_profile_created_grant_user` · `touch_profiles_updated_at`

→ แนวทางที่ใช้อยู่: **helper (stable, security definer) + RPC (plpgsql, security definer) + RLS read-only**

### 1.3 Storage buckets

| bucket | public | size limit | mime |
|---|---|---|---|
| `avatars` | true | 5 MB | jpeg/png/webp |
| `covers` | true | 10 MB | jpeg/png/webp |

### 1.4 สิทธิ์ระดับตาราง (grant)

| grantee | table | privileges |
|---|---|---|
| `authenticated` | `profiles` | SELECT (UPDATE เฉพาะบางคอลัมน์ตาม Phase 2A.1) |
| `authenticated` | `roles` / `user_roles` | SELECT |
| `anon` | `notes` | **ALL** (SELECT/INSERT/UPDATE/DELETE) ⚠️ |

### 1.5 ชั้นแอป (ปัจจุบัน)

- `src/lib/supabase/{client,server,session,profile,roles,redirect}.ts` — data access อยู่ที่ `lib/supabase/*`
- `src/app/api/profile/route.ts` — API pattern: `getCurrentUser()` → validate → `updateCreatorProfile()` → JSON
- `src/lib/profile/validation.ts` — validation เขียนมือ (ยังไม่ใช้ `zod` แม้ติดตั้งแล้ว)
- `src/components/dashboard/*` — `DashboardLayout` (sidebar 6 เมนู) · `SectionPlaceholder` (Coming soon) · `QuickActions` · `WalletSummary` (hardcode 0)
- `src/services/*` และ `src/features/*` — ว่าง (`.gitkeep`) ⏳
- `src/components/ui/icons.tsx` — มี 11 ไอคอน (ไม่มีไอคอน gift/package)
- Wallet/Transaction ใน Supabase: **ยังไม่มี** (Prisma มีโมเดล แต่เป็น dev-only ไม่ผูก runtime)

---

## 2) Inventory Foundation = อะไร (ขอบเขตที่ตีความ)

> ต้องยืนยันความหมายก่อน implement (§8 D1)

**คำจำกัดความที่เสนอ:** ชั้นข้อมูลกลางสำหรับ "สิ่งที่ผู้ใช้เป็นเจ้าของ" — ของขวัญ/แบดจ์/ของสะสม/คูปอง/ไอเทมที่ปลดล็อกจากกิจกรรม — โดย V1 = **foundation** (มีของ + เพิ่ม/ใช้/สวมใส่ + ประวัติ) ยังไม่รวมการซื้อขายจริง

| อยู่ในขอบเขต V1 | ไม่อยู่ในขอบเขต V1 |
|---|---|
| แคตตาล็อกไอเทม (reference data) | ระบบร้านค้า/ตะกร้า/ชำระเงิน |
| การเป็นเจ้าของ + จำนวน (stack) | แลกเปลี่ยน/โอนระหว่างผู้ใช้ (trading) |
| Ledger การได้มา/ใช้ไป (audit) | Marketplace / auction |
| ใช้ (consume) + สวมใส่ (equip) | ระบบสุ่มกล่อง (gacha) / ดรอปเรต |
| อ่านคลังของตัวเองผ่าน RLS | ซื้อด้วยกระเป๋าเงิน (ต้องมี wallet ก่อน) |

---

## 3) โมเดลข้อมูลที่เสนอ (ยังไม่ apply)

### 3.1 `public.item_definitions` — แคตตาล็อก (reference data)

| คอลัมน์ | ชนิด | กฎ |
|---|---|---|
| `id` | uuid | PK, `default gen_random_uuid()` |
| `code` | text | **unique**, not null (เช่น `gift_crown`, `badge_founder`) |
| `name` | text | not null |
| `description` | text | null |
| `category` | text | not null — `gift` \| `badge` \| `collectible` \| `novel` \| `music` \| `consumable` (CHECK) |
| `rarity` | text | not null default `common` — `common` \| `rare` \| `epic` \| `legendary` (CHECK) |
| `image_url` | text | null (ระยะแรกชี้ `public/gifts/*.jpg` ได้) |
| `stackable` | boolean | not null default true |
| `max_stack` | integer | null, `check (max_stack is null or max_stack > 0)` |
| `tradable` | boolean | not null default false |
| `usable` | boolean | not null default false |
| `is_active` | boolean | not null default true |
| `metadata` | jsonb | not null default `'{}'` |
| `created_at` / `updated_at` | timestamptz | default now() + trigger touch |

- index: `(category, is_active)` · unique `code`
- seed เริ่มต้น: ของขวัญ 6 ชิ้นที่มี asset อยู่แล้ว (`crown, dragon, fairy, flower, heart, star`) → ไม่ต้องมี asset ใหม่

### 3.2 `public.inventory_items` — การเป็นเจ้าของ (1 row = 1 user × 1 item)

| คอลัมน์ | ชนิด | กฎ |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid | not null → `auth.users(id)` **on delete cascade** |
| `item_id` | uuid | not null → `item_definitions(id)` **on delete restrict** |
| `quantity` | integer | not null default 1, `check (quantity > 0)` |
| `is_equipped` | boolean | not null default false |
| `acquired_at` | timestamptz | not null default now() |
| `updated_at` | timestamptz | not null default now() + trigger |

- **unique `(user_id, item_id)`** → 1 แถวต่อไอเทม (stack)
- index: `(user_id)`, `(item_id)`
- partial unique (ถ้าอนุมัติ equip): `unique (user_id, category)` เฉพาะ `is_equipped` — ต้อง denormalize `category` หรือใช้ function ตรวจ (ดู D5)

### 3.3 `public.inventory_events` — ledger (append-only)

| คอลัมน์ | ชนิด | กฎ |
|---|---|---|
| `id` | uuid | PK |
| `user_id` | uuid | not null → `auth.users(id)` cascade |
| `item_id` | uuid | not null → `item_definitions(id)` restrict |
| `delta` | integer | not null, `check (delta <> 0)` (+ได้ / −ใช้) |
| `reason` | text | not null — `grant` \| `purchase` \| `consume` \| `reward` \| `admin_adjust` \| `refund` (CHECK) |
| `reference_type` / `reference_id` | text / uuid | null (อ้างอิง order/transaction ในอนาคต) |
| `actor_id` | uuid | null → `auth.users(id)` on delete set null (staff ที่สั่ง / null = ระบบ) |
| `metadata` | jsonb | not null default `'{}'` |
| `created_at` | timestamptz | not null default now() |

- **ไม่มี `updated_at`** (ledger ต้อง immutable เหมือน `transactions` ของ Prisma)
- index: `(user_id, created_at desc)`, `(item_id)`
- revoke UPDATE/DELETE ทั้งหมด

### 3.4 Functions / RPC ที่เสนอ

| ชื่อ | ชนิด | หน้าที่ | สิทธิ์ |
|---|---|---|---|
| `inventory_quantity(p_user uuid, p_item uuid)` | sql stable | อ่านจำนวนคงเหลือ (ใช้ใน RPC) | internal |
| `inventory_grant(p_user, p_item_code, p_qty, p_reason, p_ref_type, p_ref_id)` | plpgsql definer | เพิ่มของ + เขียน ledger (atomic) | staff (level ≥ 90) |
| `inventory_consume(p_item_code, p_qty)` | plpgsql definer | ใช้ของของผู้เรียกเอง (`auth.uid()`) เฉพาะ `usable = true` | authenticated (ของตัวเอง) |
| `inventory_set_equipped(p_item_code, p_equipped)` | plpgsql definer | สวม/ถอด (ถ้าอนุมัติ D5) | authenticated (ของตัวเอง) |
| `inventory_revoke(p_user, p_item_code, p_qty, p_reason)` | plpgsql definer | ตัดของ (คืน/แบน) | staff |

> หลักเดียวกับ Phase 2B: **ปิด write ตรงบนตาราง** — เขียนได้เฉพาะผ่าน RPC หรือ service role

---

## 4) ความปลอดภัย (RLS + grants)

| ตาราง | RLS | policy ที่เสนอ |
|---|---|---|
| `item_definitions` | เปิด | `select` ให้ `authenticated` เฉพาะ `is_active = true` (ถ้าให้ anon เห็น → เพิ่ม policy แยก, D4) · **ไม่มี write policy** |
| `inventory_items` | เปิด | `select` : `user_id = auth.uid()` · ไม่มี insert/update/delete policy |
| `inventory_events` | เปิด | `select` : `user_id = auth.uid()` · ไม่มี write policy |

- `revoke all on <table> from anon` (ทุกตาราง)
- `grant select on <table> to authenticated`
- `grant execute` เฉพาะ RPC ที่ต้องใช้ (`inventory_consume`, `inventory_set_equipped` → authenticated · `inventory_grant`, `inventory_revoke` → authenticated + ตรวจระดับในฟังก์ชัน)
- `service_role` เขียนตรงได้ (server-side / backoffice เท่านั้น)

**เทียบกับที่ทำแล้ว:** เหมือน Phase 2B (read-only RLS + RPC security definer + deny by default)

---

## 5) แผนชั้นแอป (เมื่ออนุมัติ — ยังไม่ทำ)

| ชั้น | ไฟล์ที่เสนอ (ใหม่/แก้) | เหตุผล |
|---|---|---|
| Types | `src/types/inventory.ts` (ใหม่) | shared type: `InventoryItem`, `ItemDefinition`, `InventoryEvent` |
| Data access | `src/lib/supabase/inventory.ts` (ใหม่) | ตาม pattern `profile.ts` / `roles.ts` — query + mapper + `cache()` ถ้าซ้ำใน request |
| Validation | `src/lib/inventory/validation.ts` (ใหม่) | ตรวจ `itemCode`, `quantity` (จะใช้ `zod` หรือเขียนมือให้เหมือน `profile/validation.ts` — D6) |
| API | `src/app/api/inventory/route.ts` (GET) · `src/app/api/inventory/consume/route.ts` (POST) | pattern เดียวกับ `api/profile/route.ts`: `getCurrentUser()` → validate → RPC / query → JSON |
| UI page | `src/app/dashboard/inventory/page.tsx` (ใหม่) | `<Suspense>` + server component + `redirect("/login")` ถ้าไม่มี session (เหมือน `dashboard/page.tsx`) |
| UI components | `src/components/dashboard/InventoryGrid.tsx` · `InventoryItemCard.tsx` · `InventorySummary.tsx` (ใหม่) | ใช้ token เดิม (`rounded-3xl border-white/10 bg-surface/40`) ให้เข้ากับ dashboard |
| Nav | `src/components/dashboard/DashboardLayout.tsx` (+1 บรรทัด) | เพิ่มเมนู `Inventory → /dashboard/inventory` |
| Icons | `src/components/ui/icons.tsx` (+1 export) | ยังไม่มีไอคอน gift/package — เพิ่มตามสไตล์ inline SVG เดิม |
| Placeholder | `src/components/dashboard/SectionPlaceholder.tsx` | ปรับเฉพาะถ้าต้องการ `SectionKey` ใหม่ (ไม่จำเป็นถ้ามีหน้าเต็ม) |

**ไม่แตะ:** `README.md` · workflows · `.env*` · RLS ของ `profiles/roles/user_roles` · Storage buckets ที่มีอยู่

### ประเด็นสถาปัตยกรรม: `services/` vs `lib/supabase/`
- Canon ระบุ "แหล่งข้อมูลเดียวต่อเรื่อง" และของเดิมรวมที่ `lib/supabase/*` → **เสนอทำที่ `lib/supabase/inventory.ts`** และยังปล่อย `src/services/` ว่างไว้จนกว่าจะมี data-access layer ข้ามผู้ให้บริการจริง (D7)

---

## 6) แผนดำเนินงานเป็นเฟส (ยังไม่เริ่ม)

| เฟส | ขอบเขต | ผลลัพธ์ที่ตรวจได้ | ต้องอนุมัติ |
|---|---|---|---|
| **3A** | SQL: 3 ตาราง + CHECK + index + trigger `updated_at` + RLS/policies + revoke anon + grant select + 5 RPC + seed 6 ของขวัญ · ไฟล์ `docs/sql/2026xxxx-inventory-3a-up.sql` / `-down.sql` | apply บน Supabase → ตาราง/policy/grant ตรงตามสเปก · anon ถูกปฏิเสธ · authenticated อ่านได้เฉพาะของตัวเอง · ledger แก้/ลบไม่ได้ | ✅ ต้องอนุมัติก่อน apply |
| **3B** | Read path: `types` + `lib/supabase/inventory.ts` + `/dashboard/inventory` (read-only) + เมนู sidebar | ล็อกอิน → หน้า 200 แสดงไอเทมของตัวเอง · ไม่ล็อกอิน → 307 `/login` · `npm run verify` = 0 | ✅ |
| **3C** | Mutations: RPC consume/equip + API routes + optimistic UI + toast/error ภาษาไทย | ใช้ของ 1 ชิ้น → quantity ลด 1 + ledger +1 แถว · ใช้เกินจำนวน → 400 · verify = 0 | ✅ |
| **3D** (ถ้าต้องการ) | Admin: หน้า/RPC ให้ staff แจกของ (owner ทดสอบ) + bucket `items` สำหรับภาพไอเทม | owner แจกของให้ user → user เห็นในคลังทันที · staff ระดับต่ำถูกปฏิเสธ | ✅ |
| **3E** (อนาคต) | เชื่อม wallet/transaction (ซื้อของ) · ของขวัญส่งต่อ · achievement → grant | — | ต้องมี wallet ก่อน |

### แผนทดสอบต่อเฟส (ต้องรันจริง)
1. `npm run verify` = 0 ทุกเฟส (db:validate · lint · build · tsc)
2. SQL: unit-test ด้วย `psql` (begin/rollback) — insert/select/consume + ตรวจจำนวน
3. RLS: ทดสอบด้วย JWT จริง 2 บัญชี (owner + user ปกติ) ว่าเห็นเฉพาะของตัวเอง
4. UI: 200/307 + screenshot (`docs/screenshots/`) แบบเดียวกับ Phase 2D
5. Negative: ใช้เกินจำนวน · item ที่ `usable=false` · item ที่ `is_active=false` · ไม่มี session

---

## 7) ความเสี่ยง / ข้อสังเกตที่พบระหว่างวิเคราะห์

| # | เรื่อง | ผลกระทบ | ข้อเสนอ |
|---|---|---|---|
| R1 | `notes` ให้ `anon` มี INSERT/UPDATE/DELETE | ตารางทดสอบถูกเขียนทับได้จากภายนอก | ไม่เกี่ยวกับ Phase 3 — แต่ควรขออนุมัติปิด grant ทีหลัง |
| R2 | ยังไม่มี wallet/transaction ใน Supabase | ซื้อของด้วยเงินทำไม่ได้ใน V1 | V1 = grant/consume เท่านั้น (3E ค่อยเชื่อม) |
| R3 | Prisma schema ไม่ตรงกับ DB จริง (profiles 8 vs 19 คอลัมน์) | ถ้าเพิ่ม inventory ใน Prisma จะ drift หนักขึ้น | **ไม่เพิ่ม inventory ใน Prisma** จนกว่าจะตัดสิน single source (Supabase เป็นจริง) |
| R4 | Storage `protect_delete()` บล็อกการลบผ่าน SQL | ลบภาพไอเทมต้องผ่าน Storage API | bucket `items` (ถ้าทำ) จัดการด้วย service role ผ่าน Storage API |
| R5 | ไม่มีตาราง `audit` กลาง | ตรวจย้อนหลังจำกัด | ledger `inventory_events` ทำหน้าที่นี้เฉพาะ inventory |
| R6 | `profiles.points` มีอยู่แต่ยังไม่มีที่ใช้ | อาจเป็นเงินตราในอนาคต | ยังไม่ผูกใน V1 (ห้ามเพิ่มไอเดีย) |

---

## 8) จุดที่ต้องตัดสินใจก่อน implement (D1–D9)

| # | คำถาม | ตัวเลือก | ค่าแนะนำ |
|---|---|---|---|
| **D1** | "Inventory" ในที่นี้หมายถึงอะไร | (a) คลังไอเทมของผู้ใช้ (ของขวัญ/แบดจ์/ของสะสม) · (b) คลังนิยาย/เพลงที่ซื้อ · (c) คลังสินค้าร้านค้า (merch) | **(a)** — ตรงกับ "ของขวัญ + คอมมูนิตี้" ของแพลตฟอร์ม |
| **D2** | โครงสร้างการนับ | (a) stack (1 แถว/ไอเทม + quantity) · (b) instance (แต่ละชิ้นมี id/Serial/attribute) | **(a)** — ง่าย, ขยายเป็น (b) ได้ภายหลัง |
| **D3** | ledger แยกตารางหรือไม่ | (a) แยก `inventory_events` (b) ใช้ `profiles.points`-style counter เดียว | **(a)** — ตรวจย้อนหลังได้, immutable |
| **D4** | ให้ `anon` เห็นแคตตาล็อกไอเทมไหม | (a) เฉพาะ `authenticated` (b) anon อ่าน active ได้ | **(a)** ก่อน — เปิดทีหลังได้เมื่อมีหน้าร้านสาธารณะ |
| **D5** | มีระบบสวมใส่ (equip) ใน V1 ไหม | (a) มี + จำกัด 1 ชิ้น/หมวด (b) ยังไม่มี | **(a)** ถ้าต้องโชว์แบดจ์บนโปรไฟล์ · (b) ถ้าอยากลดขอบเขต |
| **D6** | validation ใช้ `zod` หรือเขียนมือ | (a) zod (ติดตั้งแล้วแต่ยังไม่ใช้) (b) เขียนมือแบบ `profile/validation.ts` | **(a)** — เริ่มใช้ตามที่ README ระบุว่า "รอ validation layer" |
| **D7** | data access วางที่ไหน | (a) `src/lib/supabase/inventory.ts` (b) `src/services/inventory.ts` | **(a)** — ตรงกับของเดิม |
| **D8** | เพิ่ม inventory ใน Prisma schema ไหม | (a) ไม่เพิ่ม (b) เพิ่มให้ตรง DB | **(a)** — Prisma ยังเป็น dev-only และ schema drift อยู่แล้ว |
| **D9** | รูปไอเทม | (a) ใช้ `public/gifts/*.jpg` ที่มีอยู่ (b) เปิด bucket `items` | **(a)** ก่อน — ลดงาน/ความเสี่ยง |

---

## 9) สรุป: รอบนี้ทำอะไรไปแล้ว / ยังไม่ทำอะไร

**ทำแล้ว (เอกสารเท่านั้น)**
- ตรวจสถานะจริงของ Supabase (ตาราง · ฟังก์ชัน · bucket · policy · grant)
- ตรวจ pattern โค้ดที่มีอยู่ (`lib/supabase/*`, `api/profile`, dashboard components, icons)
- เขียนเอกสารวิเคราะห์ + ข้อเสนอ (ไฟล์นี้) + บันทึก work-log

**ยังไม่ทำ (รออนุมัติ)**
- ❌ ไม่แก้ฐานข้อมูล / ไม่มี SQL ถูก apply · ไม่มี migration
- ❌ ไม่เขียนโค้ด app (`src/**`) · ไม่แตะ UI
- ❌ ไม่ commit / ไม่ push / ไม่ deploy
- ❌ ไม่แก้ `README.md`

**ขั้นถัดไป:** ผู้ใช้อนุมัติ D1–D9 (หรือแก้ค่าแนะนำ) → จึงสร้าง `docs/sql/…-inventory-3a-up.sql` ให้ review ก่อน apply ตามลำดับ 3A → 3B → 3C

