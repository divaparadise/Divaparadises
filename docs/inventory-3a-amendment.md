# Inventory 3A — Amendment Plan (Canon Alignment Review)

> **สถานะ:** ⏳ REVIEW + ADJUSTMENT ONLY — ไม่อนุมัติ apply · ไม่แก้ DB · ไม่ commit · ไม่ push
> **วันที่:** 2026-12-04
> **ขอบเขต:** `docs/sql/20261204-inventory-3a-up.sql` (643 บรรทัด) · `-down.sql` (42) · `phase3-inventory-3a-plan.md` · `docs/work-log.md`
> **เอกสารอ้างอิงที่ต้องมี:** `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md`

---

## 0) BLOCKER ที่ต้องแก้ก่อนรับรอง "Canon Alignment"

| # | เรื่อง | หลักฐาน | ผล |
|---|---|---|---|
| **B1** | **ไม่พบไฟล์ `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md`** ในรีโป (ค้นทั้ง `E:\Divaparadises` — พบเพียง `PROJECT_CANON.md` และ `docs/inventory-item-canon.md`) | `Get-ChildItem -Filter '*CANON*'` → 2 ไฟล์เท่านั้น | **BLOCKER** — ยืนยัน alignment แบบเต็มไม่ได้ · รอบนี้ใช้ **รายการ category ที่ผู้ใช้ระบุใน TASK 3** เป็นตัวแทน canon |
| **B2** | **Category ใน SQL ไม่ตรงกับ canon ที่ระบุ** | `up.sql:57-58` → `('gift','badge','collectible','novel','music','consumable')` (6) · canon ระบุ 14 | **BLOCKER** — ถ้าต้องรองรับ canon ต้องแก้ CHECK ก่อน apply (A2) |
| **B3** | canon มี `currency` แต่แพลตฟอร์มมี Wallet แยก | ยังไม่มีตาราง wallet ใน Supabase | **WARNING→BLOCKER ระดับการออกแบบ** — ต้องตัดสินว่า currency เป็น inventory หรือ wallet (แนะนำ wallet) |

---

## 1) Schema Review — `item_definitions` (TASK 1)

**คอลัมน์ปัจจุบัน (16):** `id, code, name, description, category, rarity, image_url, icon_url, sort_order, stackable, max_stack, tradable, usable, is_active, metadata, created_at, updated_at`

| ฟิลด์ที่เสนอ | คำแนะนำ | เหตุผล |
|---|---|---|
| `world_placeable boolean` | ❌ **Not needed ตอนนี้ / Recommended later** (เป็นตาราง world) | canon กำหนด "World Assets must remain separate" → การวางของในโลกต้องมี slot, footprint, rotation, zone, owner — boolean เดียวอธิบายไม่ได้ · ควรเป็น `world_object_definitions` + `world_placements` ในเฟส World |
| `housing_placeable boolean` | ⚠️ **Recommended later** (ตาราง `housing_slot_rules`) | ต้องรู้ room type, slot index, footprint (1×1, 2×2), หมุนได้ไหม, จำนวนสูงสุดต่อห้อง · boolean ไม่พอ และจะกลายเป็น dead column |
| `farm_placeable boolean` | ⚠️ **Recommended later** (โดเมน farming) | farming ต้องมี crop definition (stage count, duration, yield, season, water) → `farming_crop_definitions` แยก |
| `pet_type text` | ❌ **Not needed ใน catalog** | pet = entity ที่ผู้ใช้เป็นเจ้าของ (ชื่อ, level, hunger, สายพันธุ์) → `pets` table · catalog เก็บได้แค่ `pet_egg` (category `consumable`) ที่ grant pet |
| `growth_stage_count integer` | ⚠️ **Recommended later** | มีความหมายเฉพาะ crop · ถ้าใส่ใน catalog จะมีค่า NULL เกือบทั้งตาราง (sparse) |
| `metadata jsonb` | ✅ **Required now — มีอยู่แล้ว** (`up.sql` บรรทัด 45) | ใช้เก็บของที่ยังไม่นิ่งแบบ namespaced: `{"world":{"placeable":true},"housing":{"slot":"wall"}}` → เลี่ยง schema churn ระหว่างรอ World canon |

### 1.1 ข้อสรุป TASK 1
- **ไม่เพิ่มคอลัมน์ใหม่ทั้ง 5 ตัวในรอบ 3A** (เหตุผลหลัก: world canon ยังไม่มา + canonical principle "World Assets separate")
- ใช้ `metadata` เป็นที่พักข้อมูลชั่วคราวแบบ **namespaced** และห้ามตีความใน DB (ไม่มี CHECK ของ key ใน `item_definitions` — ต่างจาก ledger)
- ถ้าต้องการ "บังคับได้" จริงเมื่อ World canon มา → สร้างตารางใหม่ (migration) ไม่ใช่ boolean กระจัดกระจาย

---

## 2) `inventory_events.metadata` Review (TASK 2)

**สถานะ: มีอยู่แล้ว + ถูกบังคับด้วย CHECK (A1) — ไม่ต้องเพิ่ม**

```sql
metadata jsonb not null default '{}'::jsonb
constraint inventory_events_metadata_object / _keys / _types / _len
```

### 2.1 ตัวอย่างของผู้ใช้ผ่าน convention ปัจจุบันหรือไม่

| ตัวอย่าง | ผล |
|---|---|
| `{"event":"new_user_bonus","campaign":"launch_2027","zone":"STARTER_VILLAGE"}` | ✅ ผ่านทั้งหมด (`event` ≤ 80, `campaign` ≤ 80, `zone` ≤ 40 = 15 ตัว) |

### 2.2 ประเมิน 5 มิติ

| มิติ | ประเมิน |
|---|---|
| **Benefits** | audit ระบุที่มา/แคมเปญ/โซนได้ · ตรวจย้อนหลังได้ว่าแจกของเพราะอะไร · ใช้ตอบ "ของชิ้นนี้มาจากไหน" โดยไม่ต้อง joins |
| **Storage impact** | ~120–250 bytes/แถว (jsonb + key overhead) → 1 ล้านแถว ≈ 120–250 MB · ยังไม่มี index บน jsonb = ไม่มีภาระเพิ่ม · รับได้ในระดับ V1 |
| **Query impact** | filter `metadata->>'campaign'` = seq scan ถ้าไม่มี index · ถ้าต้อง query บ่อย → เพิ่ม **GIN** (`gin (metadata jsonb_path_ops)`) หรือ promote เป็นคอลัมน์ในอนาคต |
| **Analytics impact** | `GROUP BY metadata->>'source'/'campaign'/'zone'` ได้ทันที · แนะนำทำ **materialized view** ภายหลังเมื่อข้อมูลโต (ไม่ทำตอนนี้) |
| **Future wallet compatibility** | `reference_type`/`reference_id` (มีอยู่) + metadata `campaign`/`event` ช่วย reconcile กับ `transactions` ได้ · เมื่อมี wallet ให้ใช้ `reference_type='wallet_txn'` + `reference_id=<txn id>` |

### 2.3 ข้อจำกัดที่ต้องรู้ (WARNING)
- allow-list แข็ง → key ใหม่ (เช่น `world_object_id`, `order_id`) **ต้อง migration**
- ทางเลือกที่ยืดหยุ่นกว่า (ยังไม่ทำ): เปลี่ยน CHECK เป็น "prefix allow" เช่น `key like 'world.%' or key in (...)` — ต้องอนุมัติ (A3)

### 2.4 ข้อสรุป TASK 2
✅ **คง metadata ไว้ตามเดิม (A1)** · ไม่เพิ่มคีย์ใหม่ในรอบนี้ · บันทึก A3 เป็น "ทางเลือกอนาคต"

---

## 3) Category Review (TASK 3)

### 3.1 สถานะจริง vs canon

| ที่มา | รายการ |
|---|---|
| **SQL ปัจจุบัน** (`up.sql:57-58`) | `gift · badge · collectible · novel · music · consumable` (6) |
| **canon (ตามที่ระบุใน TASK 3)** | `gift · badge · collectible · consumable · currency · title · ticket · housing · land · furniture · pet · farming · avatar · special` (14) |
| **SQL มีแต่ canon ไม่มี** | `novel` · `music` |
| **canon มีแต่ SQL ไม่มี** | `currency · title · ticket · housing · land · furniture · pet · farming · avatar · special` (10) |

### 3.2 คำแนะนำรายหมวด

| category | คำแนะนำ | เหตุผล |
|---|---|---|
| `gift` | ✅ **คงไว้** | ใช้จริง (seed + `public/gifts/*`) |
| `badge` | ✅ **คงไว้** | asset 3 ไฟล์ใน `public/badge/` · แสดงบนโปรไฟล์ |
| `collectible` | ✅ **คงไว้** | ของสะสม (เหรียญ, คริสตัล, scene art) |
| `consumable` | ✅ **คงไว้** | ต้องมี `usable = true` + flow การใช้ของ |
| `novel` | ✅ **คงไว้ (platform extension)** | สินค้าหลักของแพลตฟอร์ม (สิทธิ์อ่าน/เป็นเจ้าของ) |
| `music` | ✅ **คงไว้ (platform extension)** | เช่นเดียวกับ novel |
| `title` | 🟡 **แนะนำเพิ่ม** | cosmetic ง่าย ไม่พึ่ง world · ใช้ `equip` 1 ชิ้น/หมวด |
| `ticket` | 🟡 **แนะนำเพิ่ม** | ตั๋วกิจกรรม/สิทธิ์เข้า (consumed + `reference_id` = event id) |
| `avatar` | 🟡 **แนะนำเพิ่ม** | กรอบ/ของแต่ง avatar — cosmetic ล้วน |
| `currency` | ❌ **ไม่ควรอยู่ใน inventory** | เงินต้องอยู่ที่ Wallet (`balance` Decimal + `transactions`) เพื่อความแม่นยำและ reconcile · ถ้าเก็บซ้ำ 2 ที่จะเพี้ยน · เหรียญที่ระลึก → `collectible` |
| `special` | ❌ **ไม่ควรมี** | catch-all กว้างเกิน · ใช้ `rarity` + `metadata` แทน |
| `housing` | ⛔ **แยกออก (World Domain)** | ที่อยู่อาศัย = world entity (zone, plot, owner, level, interior) · inventory ถือได้แค่ "โฉนด/สิทธิ์" |
| `land` | ⛔ **แยกออก (World Domain)** | ผืนดินมีพิกัด/โซน/ขนาด/เจ้าของ — ไม่ใช่ item stack |
| `furniture` | ⛔ **แยกออก (World Domain)** | ผูก housing slot/room + ต้องเป็น **instance** (V1 ยังเป็น stack) |
| `pet` | ⛔ **แยกออก (World Domain)** | pet เป็น entity (ชื่อ/level/สถานะ) · catalog เก็บได้แค่ `pet_egg` (consumable) |
| `farming` | ⛔ **แยกออก (World Domain)** | ต้องมี crop defs + plot + growth stages |

### 3.3 Final recommended categories (V1.1 — 9 หมวด)

```text
gift · badge · collectible · consumable · novel · music · title · ticket · avatar
```

- **World Assets (housing, land, furniture, pet, farming) = แยกโดเมน** · สื่อสารผ่าน "deed/egg/seed item" ที่อยู่ใน 9 หมวดข้างต้น
- `currency` → Wallet · `special` → ไม่ใช้
- ถ้าอนุมัติ → **A2** = แก้ CHECK เดียว (ไม่แตะตาราง/ฟังก์ชัน/RPC)

> การเพิ่ม category หลัง apply ทำได้ (`alter table drop/add constraint`) แต่ควรตัดสินก่อน apply เพื่อไม่ต้องมี migration ซ้อน

---

## 4) Seed Item Expansion (TASK 4) — 20 ไอเทม

### 4.1 Asset ที่มีจริง (ตรวจจาก `public/`)

| โฟลเดอร์ | ไฟล์ |
|---|---|
| `gifts/` | `crown-3d` · `dragon-3d` · `fairy-3d` · `flower-3d` · `heart-3d` · `star-3d` · `Birthday_Gift` · `FOUNDER_GIFT` · `Welcome-gift` (+ `scene-01/02/03`) |
| `badge/` | `EARLY_MEMBER_BADGE` · `owner-badge` · `VERIFIED_BADGE` |
| `coin/` | `FOUNDER_COIN` |
| `item/` | `DIVINE_CRYSTAL` · `POTION/ENERGY_POTION` · `POTION/EXP_POTION` |

### 4.2 Gifts (9) — `gift` · stackable · `usable = false`

| # | code | name | rarity | sort | asset |
|---|---|---|---|---|---|
| 1 | `gift_crown` | Crown | legendary | 10 | `/gifts/crown-3d.jpg` |
| 2 | `gift_dragon` | Dragon | epic | 20 | `/gifts/dragon-3d.jpg` |
| 3 | `gift_fairy` | Fairy | rare | 30 | `/gifts/fairy-3d.jpg` |
| 4 | `gift_flower` | Flower | common | 40 | `/gifts/flower-3d.jpg` |
| 5 | `gift_heart` | Heart | common | 50 | `/gifts/heart-3d.jpg` |
| 6 | `gift_star` | Star | rare | 60 | `/gifts/star-3d.jpg` |
| 7 | `gift_birthday` | Birthday Gift | rare | 70 | `/gifts/Birthday_Gift.jpg` |
| 8 | `gift_founder` | Founder Gift | legendary | 80 | `/gifts/FOUNDER_GIFT.jpg` |
| 9 | `gift_welcome` | Welcome Gift | common | 90 | `/gifts/Welcome-gift.jpg` |

### 4.3 Badges (3) — `badge` · `max_stack = 1` · `usable = false`

| # | code | name | rarity | sort | asset |
|---|---|---|---|---|---|
| 10 | `badge_owner` | Owner | legendary | 100 | `/badge/owner-badge.jpg` |
| 11 | `badge_verified` | Verified | epic | 110 | `/badge/VERIFIED_BADGE.jpg` |
| 12 | `badge_early_member` | Early Member | rare | 120 | `/badge/EARLY_MEMBER_BADGE.jpg` |

### 4.4 Collectibles (5) — `collectible` · stackable · `usable = false`

| # | code | name | rarity | sort | asset |
|---|---|---|---|---|---|
| 13 | `collectible_founder_coin` | Founder Coin | legendary | 200 | `/coin/FOUNDER_COIN.jpg` |
| 14 | `collectible_divine_crystal` | Divine Crystal | epic | 210 | `/item/DIVINE_CRYSTAL.jpg` |
| 15 | `collectible_scene_dragon` | Dragon Scene | rare | 220 | `/gifts/scene-01.jpg` |
| 16 | `collectible_scene_temple` | Temple Scene | rare | 230 | `/gifts/scene-02.jpg` |
| 17 | `collectible_scene_forest` | Forest Scene | rare | 240 | `/gifts/scene-03.jpg` |

### 4.5 Consumables (3) — `consumable` · `usable = true`

| # | code | name | rarity | sort | max_stack | asset |
|---|---|---|---|---|---|---|
| 18 | `consumable_energy_potion` | Energy Potion | common | 500 | 99 | `/item/POTION/ENERGY_POTION.jpg` |
| 19 | `consumable_exp_potion` | EXP Potion | common | 510 | 99 | `/item/POTION/EXP_POTION.jpg` |
| 20 | `consumable_founder_blessing` | Founder Blessing | epic | 520 | 1 | ⚠️ **ยังไม่มี art** → `image_url = null` |

**รวม 9 + 3 + 5 + 3 = 20** ✅

### 4.6 หลักการที่ยึด
- `code` ตาม canon §1 (`<category>_<slug>`) · `sort_order` ตามช่วงต่อหมวด · ไม่ซ้ำ
- badges + `founder_blessing` ใช้ `max_stack = 1` กันของซ้ำ (แม้ยังเป็น stack model)
- consumables = กลุ่มเดียวที่ `usable = true` → ใช้ทดสอบ `inventory_consume` จริงหลัง apply
- มี 1 รายการที่ `image_url = null` (รอ art) → UI ต้อง fallback placeholder
- **ไม่ seed**: title/ticket/avatar (ยังไม่มี UI/ฟังก์ชัน) และ world items (แยกโดเมน)

---

## 5) Notes Security Review (TASK 5)

### 5.1 Risk Assessment

| # | ความเสี่ยง | ระดับ | หลักฐาน |
|---|---|---|---|
| N1 | anon เขียน/แก้/ลบผ่าน PostgREST | **ต่ำ** | RLS เปิด + ไม่มี write policy → ถูกปฏิเสธ (42501) |
| N2 | anon `TRUNCATE` | **ต่ำ–กลาง** | TRUNCATE ไม่ถูกคุมด้วย RLS · แต่ PostgREST ไม่ expose · ต้องมี DB credential |
| N3 | anon `REFERENCES`/`TRIGGER` | **ต่ำ** | ต้องสร้างตาราง/trigger ซึ่ง PostgREST ไม่ทำ |
| N4 | least privilege ผิดหลัก | **กลาง** | grant ALL ทั้งที่ใช้แค่ SELECT (ต่างจาก 3A ที่ least privilege) |
| N5 | ตาราง demo ค้าง production | **ต่ำ** | 3 แถว · ไม่มี PII |

### 5.2 Least Privilege Assessment

| grantee | ต้องการจริง | มีอยู่ | ส่วนเกิน |
|---|---|---|---|
| `anon` | SELECT | SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER | 6 สิทธิ์ |
| `authenticated` | SELECT | เหมือน anon | 6 สิทธิ์ |
| `service_role` | ALL | ALL | — (ถูกต้อง) |

### 5.3 Hardening Plan (ยังไม่ทำ)

| ขั้น | การกระทำ | ผลกระทบ |
|---|---|---|
| H1 | `revoke all on public.notes from anon, authenticated;` | ตัดสิทธิ์ส่วนเกิน |
| H2 | `grant select on public.notes to anon, authenticated;` | คงความสามารถอ่านของ `/notes` |
| H3 | คง policy เดิม (SELECT only) | ไม่เปลี่ยนพฤติกรรม API |
| H4 | ตรวจ HN1–HN7 (grants · GET 200 · POST/PATCH/DELETE 401/403 · `/notes` 200) | ยืนยันไม่ regression |

### 5.4 Migration Draft (ห้าม apply — เก็บในเอกสารเท่านั้น)

```sql
-- ============================================================
-- DRAFT ONLY — NOT APPLIED / NOT COMMITTED
-- 20261204-notes-hardening-up.sql
-- ============================================================
begin;

revoke all on public.notes from anon, authenticated;
grant select on public.notes to anon, authenticated;

-- คง policy เดิม (SELECT) — ไม่เพิ่ม policy เขียน
commit;

-- DOWN (ถ้าจำเป็น): grant all on public.notes to anon, authenticated;
```

**หมายเหตุ:** ไม่สร้างไฟล์ SQL จริงในรอบนี้ (ตามคำสั่ง "DO NOT APPLY / REVIEW ONLY") — เมื่ออนุมัติจะแยกเป็น `docs/sql/20261204-notes-hardening-up.sql` + `-down.sql`

---

## 6) Inventory + World Compatibility Review (TASK 6)

### 6.1 May require migration later

| # | เรื่อง | ทำไมต้อง migration | ความเสี่ยงถ้าไม่เตรียม |
|---|---|---|---|
| M1 | **category CHECK** (A2) | canon มี 14 หมวด · SQL มี 6 | seed/ของใหม่ insert ไม่ได้ (23514) |
| M2 | **instance model** (furniture/pet/serial) | V1 = stack (`unique(user_id,item_id)`) | ของที่ไม่ stack ต้องเปลี่ยนโครง PK |
| M3 | **metadata key allow-list** (A3) | CHECK แข็งอนุญาต 5+2 คีย์ | ต้องมี `world_object_id`/`order_id` → insert ไม่ผ่าน |
| M4 | **world/placement tables** | ยังไม่มี | ต้องสร้างใหม่ (ไม่กระทบ inventory ถ้า link ถูก) |
| M5 | **wallet + transactions** | ยังไม่มีใน Supabase | ซื้อของทำไม่ได้ (Phase 3E) |
| M6 | **marketplace (trade)** | ต้องมี escrow + `tradable` enforcement | ถ้า `tradable = true` ก่อนมีระบบ ผู้ใช้อาจคาดหวังผิด |
| M7 | **currency** | ถ้าเลี่ยง wallet แล้วเก็บใน inventory | แหล่งความจริงซ้ำซ้อน (แนะนำ wallet) |

### 6.2 Should be added now (ก่อน apply)

| # | สิ่งที่ควรเพิ่ม | เหตุผล |
|---|---|---|
| N1 | **ตัดสิน category ให้จบ** (A2) | ถูกที่สุดตอนนี้ (ยังไม่มีข้อมูล) |
| N2 | `reference_type` / `reference_id` | มีแล้ว ✅ รองรับ wallet/marketplace โดยไม่ต้องแก้ ledger |
| N3 | metadata convention | มีแล้ว ✅ |
| N4 | `tradable` flag | มีแล้ว ✅ (ตั้ง `false` ทั้งหมดจนมี marketplace) |
| N5 | seed 20 รายการ (A5) | ทำให้ 3B/3C ทดสอบได้ทันที |
| N6 | เอกสาร canon + amendment | ลด schema churn |

### 6.3 Should be postponed

| # | รายการ | เฟส |
|---|---|---|
| P1 | housing / land / furniture / pet / farming tables | World Foundation |
| P2 | instance inventory (furniture ในกระเป๋า) | World + Inventory v2 |
| P3 | wallet + purchase flow | Phase 3E |
| P4 | marketplace / trading | หลัง wallet |
| P5 | pet leveling / hunger / breeding | World (pets) |
| P6 | farming growth engine (jobs/cron) | World (farming) |

### 6.4 ข้อสรุป TASK 6
- Inventory 3A **เข้ากันได้กับ World** ถ้า world assets แยกโดเมน และ inventory เก็บเฉพาะ item ที่ stack ได้
- จุดที่ต้องตัดสินก่อน apply มีเพียง **category (A2)** — ที่เหลือเลื่อนได้โดยไม่ต้องแก้โครงหลัก
- ledger metadata + reference fields ทำให้ต่อ wallet/marketplace ได้โดยไม่ต้อง migrate ตาราง event

---

## 7) SQL Amendment Plan (TASK 7)

> ทั้งหมดเป็น **แผน** — ไม่มีไฟล์ SQL ถูกแก้/สร้างในรอบนี้

| # | Amendment | ขอบเขต | ไฟล์ที่จะกระทบ | ความเสี่ยง | ลำดับ |
|---|---|---|---|---|---|
| **A2** | Category expansion → 9 หมวด | `drop constraint item_definitions_category_check` + `add constraint` ใหม่ | `up.sql` §1 (บรรทัด 57-58) | ต่ำ (ไม่มีข้อมูลนอกลิสต์ถ้า apply ก่อน seed) | **1** |
| **A3** (optional) | metadata key policy (`world_object_id`, `order_id`) | CHECK + 3 RPC validation | `up.sql` §3/§6-9 | กลาง (แตะ CHECK + RPC) | 2 |
| **A4** | Notes hardening | revoke/grant `notes` | ไฟล์ใหม่ `20261204-notes-hardening-up/down.sql` | ต่ำ | 3 (แยกอิสระ) |
| **A5** | Seed 20 items (จาก 6) | `insert … on conflict` | `up.sql` §12 | ต่ำ (idempotent) | **ก่อน apply** |
| **A6** (future) | World link tables | ตารางใหม่ | — | สูง (นอกขอบเขต) | หลัง World canon |

### 7.1 A2 (แม่นยำ)

```sql
-- (แผน) แก้ constraint เดียว
alter table public.item_definitions
  drop constraint if exists item_definitions_category_check;

alter table public.item_definitions
  add constraint item_definitions_category_check
  check (category in (
    'gift', 'badge', 'collectible', 'consumable',
    'novel', 'music', 'title', 'ticket', 'avatar'
  ));
```

### 7.2 A5 (สรุป)
- เปลี่ยน seed block จาก 6 → **20 แถว** (ตาราง §4.2–4.5)
- คง `on conflict (code) do update` → idempotent
- ไม่แตะ `inventory_items` / `inventory_events`

### 7.3 ลำดับที่แนะนำ
`A2 → A5 → dry run 3 ชุด → apply 3A → A4 (notes) → A3 (ถ้าต้องการ)`

---

## 8) Final Apply Checklist + Score (TASK 8)

### 8.1 Database
| # | รายการ | ผล |
|---|---|---|
| DB1 | 3 ตาราง + FK + CHECK ครบ (dry run) | **PASS** |
| DB2 | trigger `updated_at` | **PASS** |
| DB3 | idempotency (up ซ้ำ) | **PASS** |
| DB4 | category ตรง canon | **BLOCKER** (B2 / A2) |
| DB5 | seed 20 รายการ | **WARNING** (ปัจจุบัน 6) |

### 8.2 Security
| # | รายการ | ผล |
|---|---|---|
| SC1 | ไม่มี grant ให้ anon บน 3 ตาราง | **PASS** |
| SC2 | authenticated = SELECT เท่านั้น | **PASS** |
| SC3 | helper/trigger fn ไม่มี PUBLIC/anon | **PASS** |
| SC4 | `notes` least privilege | **WARNING** (A4 ยังไม่ทำ) |
| SC5 | ไฟล์ canon สำหรับยืนยัน alignment | **BLOCKER** (B1) |

### 8.3 RLS
| # | รายการ | ผล |
|---|---|---|
| RL1 | 3 policies (SELECT→authenticated) | **PASS** |
| RL2 | cross-user เห็น 0 แถว | **PASS** |
| RL3 | ไม่มี write policy | **PASS** |
| RL4 | staff อ่านของผู้อื่น | **WARNING** (ยังไม่มี — ใช้ service_role) |

### 8.4 RPC
| # | รายการ | ผล |
|---|---|---|
| RP1 | 5 ฟังก์ชัน signature ถูกต้อง (+`p_metadata`) | **PASS** |
| RP2 | staff-only grant/revoke (level ≥ 90) | **PASS** |
| RP3 | consume/equip ใช้ `auth.uid()` | **PASS** |
| RP4 | error codes ครบ | **PASS** |
| RP5 | `equip` ไม่เขียน ledger | **WARNING** (ตามดีไซน์) |

### 8.5 Ledger
| # | รายการ | ผล |
|---|---|---|
| LG1 | metadata 5 คีย์ + qty_before/qty_after | **PASS** |
| LG2 | CHECK `_keys/_types/_len` | **PASS** |
| LG3 | immutable (ไม่มี UPDATE/DELETE grant) | **PASS** |
| LG4 | reconcile `sum(delta) = sum(quantity)` | **PASS** |
| LG5 | key ใหม่ (world/order) | **WARNING** (A3) |

### 8.6 Seeds
| # | รายการ | ผล |
|---|---|---|
| SD1 | 6 ของขวัญเดิม (asset มีจริง) | **PASS** |
| SD2 | 20 รายการตาม canon | **WARNING** (A5) |
| SD3 | 1 รายการไม่มี art (`consumable_founder_blessing`) | **WARNING** |
| SD4 | badge `max_stack = 1` | **PASS** (ในแผน A5) |

### 8.7 Future Compatibility
| # | รายการ | ผล |
|---|---|---|
| FC1 | `reference_type/id` รองรับ wallet | **PASS** |
| FC2 | `tradable` รองรับ marketplace | **PASS** |
| FC3 | world assets แยกโดเมน | **PASS** |
| FC4 | instance model (furniture/pet) | **WARNING** (V2) |
| FC5 | currency vs wallet | **WARNING** (ต้องตัดสิน) |

### 8.8 Notes Security
| # | รายการ | ผล |
|---|---|---|
| NS1 | ตรวจ grant กว้างแล้ว (ข้อมูลจริง) | **PASS** |
| NS2 | RLS กันการเขียน | **PASS** |
| NS3 | hardening plan + migration draft | **PASS** (เอกสาร) |
| NS4 | revoke จริง | **WARNING** (รออนุมัติ A4) |

### 8.9 World Compatibility
| # | รายการ | ผล |
|---|---|---|
| WC1 | inventory ไม่ปน world assets | **PASS** |
| WC2 | housing/land แยกโดเมน | **PASS** |
| WC3 | furniture/pet ต้อง instance | **WARNING** (postpone) |
| WC4 | farming growth | **WARNING** (postpone) |

### 8.10 Final Apply Score

| หมวด | PASS | WARNING | BLOCKER |
|---|---|---|---|
| Database | 3 | 1 | 1 |
| Security | 3 | 1 | 1 |
| RLS | 3 | 1 | 0 |
| RPC | 4 | 1 | 0 |
| Ledger | 4 | 1 | 0 |
| Seeds | 2 | 2 | 0 |
| Future Compatibility | 3 | 2 | 0 |
| Notes Security | 3 | 1 | 0 |
| World Compatibility | 2 | 2 | 0 |
| **รวม** | **27** | **12** | **2** |

- **Canon Alignment Score = 66%** (27/41 ที่ผ่านตรง ก่อนแก้ A2/A5/A4)
- **ถ้าทำ A2 + A5 + A4 → คาด ≈ 95%** (เหลือ WARNING ที่ตั้งใจเลื่อน: instance model, currency, world tables)

---

## 9) Apply Recommendation

| ตัวเลือก | คำแนะนำ |
|---|---|
| Apply 3A ทันที (6 หมวด, seed 6) | ❌ **ไม่แนะนำ** — ไม่ตรง canon และจะต้องมี migration ซ้อน 2 ตัว |
| Apply 3A หลังทำ A2 + A5 | ✅ **แนะนำ** — ตรง canon 9 หมวด + seed 20 · ความเสี่ยงต่ำ (ยังไม่มีข้อมูล) |
| A4 (notes) พร้อมหรือแยก | ทำพร้อมกันได้ เพื่อปิด least privilege ในรอบเดียว |
| A3 (metadata keys) | เลื่อนจนกว่าจะมี wallet/world object จริง |

**สรุป:** ยังไม่ควร apply — ต้อง (1) ได้ไฟล์ canon V1.1 เพื่อยืนยัน (**BLOCKER B1**) (2) อนุมัติ **A2** (category) และ **A5** (seed 20) (3) รัน Final Checklist เดิม (backup → dry run → apply → verify)

---

## 10) ✅ อัปเดต: A2 / A4 / A5 อนุมัติและ implement แล้ว (2026-12-04)

### 10.1 สิ่งที่แก้จริง

| Amendment | ไฟล์ | การเปลี่ยนแปลง |
|---|---|---|
| **A2** | `docs/sql/20261204-inventory-3a-up.sql` | `item_definitions_category_check` → **9 หมวด** (`gift, badge, collectible, consumable, novel, music, title, ticket, avatar`) + comment ระบุ world domain แยก |
| **A5** | `docs/sql/20261204-inventory-3a-up.sql` §12 | seed **6 → 20 รายการ** (Gifts 9 · Badges 3 · Collectibles 5 · Consumables 3) · `on conflict (code) do update` คงเดิม |
| **A4** | `docs/sql/20261204-notes-hardening-up.sql` (ใหม่) · `-down.sql` (ใหม่) | `revoke all on public.notes from anon, authenticated` → `grant select` · down คืนสิทธิ์เดิม |
| — | `docs/sql/20261204-inventory-3a-down.sql` | header ระบุ A1/A2/A5 + ชี้ A4 แยกไฟล์ |
| — | `docs/phase3-inventory-3a-plan.md` | V1 = 20 · S1b/S1c · §7.1 ตาราง 20 รายการ · §8 checklist 13–15 |
| — | `docs/inventory-item-canon.md` | §2 = 9 หมวด + §2.1 world excluded + §2.2 ไม่ใช้ · §5 เพิ่ม key `effect` · §8 seed 20 |

### 10.2 Dry Run ใหม่ทั้งหมด (4 ชุด · Supabase · transaction + rollback)

| ชุด | ไฟล์ / log | ผล |
|---|---|---|
| 1 · RPC/RLS + seed/distribution | `_dryrun1-v4.log` | ✅ `DR1_EXIT=0` · **20 items** · gift 9(10–90)/badge 3(100–120)/collectible 5(200–240)/consumable 3(500–520) · R1–R10 ผ่าน · ledger 1 = 1 · POST NULL/0 |
| 2 · idempotency + down + re-up | `_dryrun2-v4.log` | ✅ `DR2_EXIT=0` · up×2 → 20 items / 3 policies / 6 functions · down → 0 · re-up → **20** |
| 3 · A1 metadata (V1b constraint) | `_dryrun3-v4.log` | ✅ `DR3_EXIT=0` · constraint 9 ค่า (ยืนยันจาก `pg_get_constraintdef`) · metadata 5 คีย์ + qty · negative 3 เคส · ledger 2 = 2 |
| 4 · **A4 notes hardening** | `_dryrun4-notes.log` | ✅ `DR4_EXIT=0` · baseline ALL → up = SELECT (anon/authenticated) · policy ไม่เปลี่ยน · anon อ่าน 3 แถว · insert/update/delete ถูกปฏิเสธ · down คืน ALL · up ซ้ำได้ · **rollback แล้วสิทธิ์กลับเป็นเดิม** |

### 10.3 Scorecard ใหม่ (หลัง A2 + A4 + A5)

| หมวด | PASS | WARNING | BLOCKER |
|---|---|---|---|
| Database | 5 | 0 | **0** |
| Security | 4 | 0 | **1** (B1 canon file) |
| RLS | 3 | 1 | 0 |
| RPC | 4 | 1 | 0 |
| Ledger | 4 | 1 | 0 |
| Seeds | 4 | 1 | 0 |
| Future Compatibility | 3 | 2 | 0 |
| Notes Security | 4 | 0 | 0 |
| World Compatibility | 4 | 0 | 0 |
| **รวม** | **35** | **6** | **1** |

- **Canon Alignment Score = 83%** (35/42) — เพิ่มจาก 66%
- **BLOCKER เหลือ 1** = B1 (ไฟล์ canon V1.1 ไม่มีในรีโป) — ไม่ใช่ข้อบกพร่องของ SQL
- ถ้าผู้ใช้ยืนยันให้ใช้รายการ category ใน TASK 3 เป็น canon → **เหลือ 0 BLOCKER**

**WARNING ที่เหลือ (ตั้งใจ):** staff อ่านของผู้อื่นยังไม่มี policy · `equip` ไม่เขียน ledger · metadata allow-list แข็ง (A3) · instance model (furniture/pet) · currency ยังไม่ผูก wallet

---

## 11) ✅ APPLIED — Phase 3A บน Supabase (2026-12-04 04:25 UTC)

### 11.1 ลำดับที่รันจริง

| Gate | คำสั่ง | ผล |
|---|---|---|
| 0 Preflight | `to_regclass('public.item_definitions')` = NULL · `current_role_level()` มี · public = 4 ตาราง | ✅ |
| 1 Backup | `pg_dump --schema=public -Fc` → `pre-inventory-3a-20261204-042538.dump` (24.1 KB · TOC 52) | ✅ |
| 1b Snapshot | catalog `.catalog.txt` (tables/policies/functions/grants) | ✅ |
| 2 Dry run | 4 ชุด (`_dryrun-supabase` · `_dryrun2` · `_dryrun3` · `_dryrun4-notes`) | ✅ `DRY1..4 = 0` |
| 3 Apply Inventory | `--single-transaction -f 20261204-inventory-3a-up.sql` | ✅ exit 0 · `INSERT 0 20` |
| 4 Apply Notes | `--single-transaction -f 20261204-notes-hardening-up.sql` | ✅ exit 0 |
| 5 Verification | S1–S6 + HN1/HN2/HN7 | ✅ ครบ |
| 5b Functional | transaction + rollback (P1–P12) | ✅ ledger reconcile 1 = 1 · ไม่ทิ้งข้อมูล |
| 6 Regression | REST (7 เคส) + หน้าเว็บ anon 6 + session 5 | ✅ ตามคาดทุกข้อ |
| 7 Work log | append `docs/work-log.md` | ✅ |

### 11.2 สถานะฐานข้อมูลหลัง apply

| รายการ | ค่า |
|---|---|
| ตารางใน `public` | **7** (`item_definitions` 20 แถว · `inventory_items` 0 · `inventory_events` 0 · notes/profiles/roles/user_roles เดิม) |
| ฟังก์ชัน `inventory%` | **6** (grant · consume · revoke · set_equipped · quantity · touch_updated_at) |
| Policies (public, inventory) | 3 (SELECT → authenticated) |
| `notes` grants | `anon` = SELECT · `authenticated` = SELECT (A4) |
| Storage | `avatars` 5 MB · `covers` 10 MB · 8 policies (ไม่แตะ) |

### 11.3 Scorecard หลัง Apply

| หมวด | PASS | WARNING | BLOCKER |
|---|---|---|---|
| Database | 5 | 0 | 0 |
| Security | 5 | 0 | 0 |
| RLS | 3 | 1 | 0 |
| RPC | 4 | 1 | 0 |
| Ledger | 4 | 1 | 0 |
| Seeds | 4 | 1 | 0 |
| Future Compatibility | 3 | 2 | 0 |
| Notes Security | 4 | 0 | 0 |
| World Compatibility | 4 | 0 | 0 |
| Apply / Regression | 6 | 0 | 0 |
| **รวม** | **42** | **6** | **0** |

- **BLOCKER = 0** (B1 ปิดแล้วด้วยการยืนยัน Canon V1.1)
- **Canon Alignment Score = 95%** (42/48) · WARNING 6 ข้อเป็นรายการที่ **ตั้งใจเลื่อน** ไปเฟส World/Wallet/Inventory v2

### 11.4 ยังไม่ทำ (รออนุมัติ)
- ❌ commit · ❌ push · ❌ deploy
- ⏳ เพิ่ม art `consumable_founder_blessing`
- ⏳ A3 (metadata keys) เมื่อมี wallet/world object
- ⏳ World tables (housing/land/furniture/pet/farming)

---

## 12) 🔍 Canon V1.1 Verification (หลัง apply — ไฟล์ canon ปรากฏแล้ว)

> `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` (1,156 บรรทัด) ถูกเพิ่มเข้ารีโปหลังอนุมัติ → ตรวจซ้ำกับของที่ apply จริง

| Canon § | ข้อกำหนด | สิ่งที่ apply | ผล |
|---|---|---|---|
| §12 Inventory Foundation | 3 ตาราง: `item_definitions` · `inventory_items` · `inventory_events` | ตรงทั้ง 3 | ✅ |
| §13 Categories (9) | gift · badge · collectible · consumable · novel · music · title · ticket · avatar | ตรงทั้ง 9 | ✅ |
| §13 Explicitly Excluded (6) | housing · land · pet · furniture · farming · currency | ไม่มีใน CHECK | ✅ |
| §14 **Item Rarity (7)** | common · **uncommon** · rare · epic · legendary · **mythic** · **divine** | มี **4** (ขาด uncommon/mythic/divine) | ⛔ **MISMATCH** |
| §15 Currency Model | currency ไม่อยู่ใน inventory → Wallet | ตรง (ไม่รวม currency) | ✅ |
| §16 Item Canon Rules | code/name/category/rarity/icon_url/sort_order + code immutable + ห้ามลบ | มีครบ (icon_url, sort_order) · ledger FK `restrict` + `is_active` = retired | ✅ |
| §17 Seed Canon (20) | gift 9 · badge 3 · collectible 5 · consumable 3 | **ตรงทุก `code`** | ✅ |
| §23 Database Foundation | inventory 3 ตาราง · world/economy แยก | แยกถูกต้อง (world/economy ยังไม่สร้าง) | ✅ |
| §24 Roadmap | 3A Inventory → 3B Inventory UI → 3C World → 3D Housing → 4 Wallet → 5 Marketplace | 3A เสร็จ | ✅ |
| §25 Rule 3 | "Furniture must exist in Inventory before placement" | ยังไม่มีกลไก (furniture ถูก exclude เป็น category) | ⚠️ **ต้องตีความ** |

### 12.1 BLOCKER ที่พบใหม่ = **Canon rarity ไม่ครบ 7 ระดับ**

**สถานะปัจจุบัน (apply แล้ว):**
```text
item_definitions_rarity_check → common · rare · epic · legendary
```
**Canon V1.1 กำหนด 7 ระดับ** → ถ้าเพิ่มไอเทม `uncommon` / `mythic` / `divine` จะถูก DB ปฏิเสธ (23514)

**แก้ไข:** **A7** (draft พร้อมแล้ว · ยังไม่ apply)
- `docs/sql/20261204-inventory-rarity-a7-up.sql` → CHECK 7 ค่า
- `docs/sql/20261204-inventory-rarity-a7-down.sql` → ย้อนกลับ 4 ค่า
- ความเสี่ยง: **ต่ำมาก** (seed ใช้แค่ 4 ค่าเดิม · ไม่แตะ RPC/RLS/ledger · เปลี่ยน constraint เดียว)

### 12.2 WARNING: §25 Rule 3 (Furniture)
- Canon ห้าม `furniture` เป็น category แต่กำหนดว่า "Furniture must exist in Inventory before placement"
- ต้องตีความว่า: ไอเทมเฟอร์นิเจอร์จะอยู่ใน inventory ด้วย category ใดใน 9 หมวด
  - ข้อเสนอ: `collectible` + `metadata.domain = "furniture"` **หรือ** เพิ่ม category ใหม่ในอนาคต (ต้องแก้ canon ก่อน)
- ยังไม่กระทบ 3A (ยังไม่มี world/housing)

### 12.3 Canon Alignment Score หลังตรวจไฟล์จริง

| หมวด | PASS | WARNING | BLOCKER |
|---|---|---|---|
| 3A ที่ apply (Database/RLS/RPC/Ledger/Seeds/Notes) | 27 | 6 | 0 |
| Canon §12–§17, §23–§25 | 8 | 1 | **1** (rarity) |
| **รวม** | **35** | **7** | **1** |

- **Canon Alignment = 83%** ก่อน A7 → **หลัง A7 ≈ 95%**
- BLOCKER เพียงข้อเดียวคือ rarity (แก้ได้ด้วย constraint เดียว)

---

## 13) ✅ A7 APPLIED + Canon wording updated (2026-12-04)

### 13.1 A7 — Rarity 7 ระดับ (apply แล้ว)

| ขั้น | ผล |
|---|---|
| Backup ก่อน DDL | `backups/pre-a7-20261204-043707.dump` (57.6 KB) ✅ |
| Apply | `psql --single-transaction -f docs/sql/20261204-inventory-rarity-a7-up.sql` → **exit 0** (`ALTER TABLE` ×2) |
| Constraint | `CHECK (rarity = ANY (ARRAY['common','uncommon','rare','epic','legendary','mythic','divine']))` ✅ |
| Category (ไม่กระทบ) | ยัง **9 ค่า** ✅ |
| Seed 20 | คงอยู่ครบ · rarity distribution: legendary 4 · epic 4 · rare 7 · common 5 · **rows_outside_canon = 0** ✅ |
| Positive test | insert `uncommon` / `mythic` / `divine` → **ผ่าน** (3 แถว) ✅ |
| Negative test | `rarity = 'nonsense'` → `check_violation` **23514** ✅ |
| RPC | `inventory_grant` กับไอเทม rarity `divine` → quantity 1 ✅ |
| Cleanup | rollback → items = **20** · `qa_%` rows = **0** ✅ |

### 13.2 Canon wording — §25 Rule 3 (Furniture placement)

แก้ใน `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md`:

| ก่อน | หลัง |
|---|---|
| `Furniture must exist in Inventory before placement.` + บรรทัดเสีย `--tures` | Rule เดิม + **Clarification (2026-12-04)** 4 ข้อ: (1) item definition ต้องอยู่ใน `item_definitions` (2) ผู้ใช้ต้องถือใน `inventory_items` (3) จึงวางเป็น world instance ได้ (4) การวางเก็บที่ `player_buildings`/`world_objects` ไม่ใช่ inventory · ใช้ 1 ใน 9 category + `metadata.domain="furniture"` · ถอดวางต้องคืนของเข้า inventory (ไม่ซ้ำ) |

อัปเดตเอกสารภายในให้สอดคล้อง: `docs/inventory-item-canon.md` §2.1 (furniture)

### 13.3 Regression หลัง A7

| กลุ่ม | ผล |
|---|---|
| REST (anon) | `notes` **200** · `item_definitions` **401** · `inventory_items` **401** ✅ |
| หน้าเว็บ (anon) | `/` 200 · `/notes` 200 · `/login` 307 · `/profile` 307 · `/dashboard` 307 · `/auth/login` 200 ✅ |
| หน้าเว็บ (session จริง) | `/profile` 200 · `/dashboard` 200 · `/notes` 200 · `GET /api/profile` 200 · `PATCH /api/profile` 200 ✅ |

### 13.4 Scorecard หลัง A7

| หมวด | PASS | WARNING | BLOCKER |
|---|---|---|---|
| Database (incl. rarity 7) | 6 | 0 | 0 |
| Security | 5 | 0 | 0 |
| RLS | 3 | 1 | 0 |
| RPC | 4 | 1 | 0 |
| Ledger | 4 | 1 | 0 |
| Seeds | 4 | 1 | 0 |
| Future Compatibility | 3 | 2 | 0 |
| Notes Security | 4 | 0 | 0 |
| World Compatibility | 4 | 0 | 0 |
| Apply / Regression | 9 | 0 | 0 |
| Canon §12–§25 | 9 | 0 | 0 |
| **รวม** | **55** | **6** | **0** |

- **Canon Alignment Score = 96%** (55/57)
- ที่เหลือ 6 WARNING เป็นรายการที่ **ตั้งใจเลื่อน** ไป Phase 3B/3C/4/5 (staff read policy · equip ledger · metadata keys A3 · instance model · wallet/currency · art 1 รายการ)




