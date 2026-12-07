# Inventory Item Canon — DIVAPARADISES

> **สถานะ:** ✅ ใช้งานจริง (commit `1e58c8a`) · แก้ไขล่าสุด 2026-12-04 — Rarity **7 ระดับ**, equip = `badge`/`title`/`avatar`, เพิ่ม `metadata.domain`
> **ใช้กับ:** `public.item_definitions` (Phase 3A) และทุกไอเทมที่จะเพิ่มในอนาคต
> **หลัก:** canon นี้ต้อง **บังคับได้จริง** — ทุกข้อโยงกับ CHECK constraint / RPC / UI ที่มีอยู่ ไม่ใช่แค่ข้อตกลงลม ๆ

---

## 1) กติกาการตั้ง `code`

| กฎ | ค่า |
|---|---|
| รูปแบบ | `<category>_<slug>` · `^[a-z0-9_]{3,60}$` (บังคับโดย DB: `item_definitions_code_format`) |
| ตัวคั่น | `_` เท่านั้น (ห้าม `-`, ช่องว่าง, ตัวพิมพ์ใหญ่, อักขระไทย) |
| ความหมาย | ต้องอ่านแล้วเดาหมวดได้ทันที |
| ห้ามเปลี่ยนภายหลัง | `code` ถูกอ้างใน RPC/API/เอกสาร — ถ้าจำเป็นต้องเปลี่ยน ให้สร้าง code ใหม่ + ปิดตัวเก่า (`is_active = false`) |
| ตัวอย่าง | ✅ `gift_crown` · `badge_founder` · `novel_moonlit_01` · `music_echo_theme` · `consumable_potion` |
| ตัวอย่างที่ผิด | ❌ `Crown` · `gift-crown` · `ของขวัญมงกุฎ` · `gift_crown_2026_final_v2` |

> `code` เป็น **natural key** ที่ client ส่งเข้ามาใน RPC (`inventory_grant('gift_crown')`) — ห้ามใช้ uuid ของแถวเป็นตัวอ้างจาก client

---

## 2) Category (9 หมวด — บังคับโดย CHECK · A2)

| `category` | ความหมาย | `stackable` | `max_stack` | `usable` | `tradable` | ช่วง `sort_order` |
|---|---|---|---|---|---|---|
| `gift` | ของขวัญส่งต่อ/ของขวัญชุมชน | true | null | false | false | 10–99 |
| `badge` | แบดจ์ความสำเร็จ แสดงบนโปรไฟล์ | true | **1** | false | false | 100–199 |
| `collectible` | ของสะสม/อาร์ตแวร์ | true | null | false | true (อนาคต) | 200–299 |
| `novel` | สิทธิ์เข้าถึง/เป็นเจ้าของนิยาย | true | 1 | false | false | 300–399 |
| `music` | สิทธิ์เข้าถึง/เป็นเจ้าของเพลง | true | 1 | false | false | 400–499 |
| `consumable` | ใช้แล้วหมด (โพชั่น/ตั๋วใช้ครั้งเดียว) | true | 1–99 | **true** | false | 500–599 |
| `title` | ฉายา/ตำแหน่งที่แสดงบนโปรไฟล์ | true | 1 | false (ใช้ equip) | false | 600–699 |
| `ticket` | ตั๋วกิจกรรม/สิทธิ์เข้า | true | 1–99 | **true** | false | 700–799 |
| `avatar` | กรอบ/ของแต่ง avatar | true | 1 | false (ใช้ equip) | false | 800–899 |

### 2.1 หมวดที่ **ไม่อยู่** ใน inventory (World Domain — ต้องแยก)

| category | เหตุผล | ที่ควรอยู่ |
|---|---|---|
| `housing` | world entity (zone, plot, owner, interior) | World Foundation |
| `land` | ผืนดินมีพิกัด/โซน/ขนาด | World Foundation |
| `furniture` | **ไม่ใช่ category** · เป็น "ไอเทม" ที่ต้องมีใน inventory ก่อนวาง (Canon §25 Rule 3) | ใช้ 1 ใน 9 หมวด + `metadata.domain = "furniture"` · การวางอยู่ใน `player_buildings`/`world_objects` |
| `pet` | entity มีชื่อ/level/สถานะ | World (pets) · catalog เก็บแค่ `pet_egg` (consumable) |
| `farming` | crop defs + plot + growth stages | World (farming) |

### 2.2 หมวดที่ **ไม่ใช้**
- `currency` → **Wallet** (balance Decimal + transactions) · เหรียญที่ระลึกใช้ `collectible`
- `special` → ใช้ `rarity` + `metadata` แทน (catch-all ทำให้ query/รายงานเพี้ยน)

---

## 3) Rarity (7 ระดับ — บังคับโดย CHECK · A7)

| `rarity` | ความหมาย | token สีที่ใช้แสดง (มีอยู่แล้วใน `tailwind.css`) |
|---|---|---|
| `common` | ของทั่วไป ได้บ่อย | `text-muted` · `border-white/15` |
| `uncommon` | ดีกว่าปกติ เล็กน้อย | `text-iri-mist` · `border-iri-mist/45` |
| `rare` | หายากพอสมควร | `text-iri-rose` · `border-iri-rose/45` |
| `epic` | หายาก ต้องมีเงื่อนไข | `text-iri-orchid` · `border-iri-orchid/55` |
| `legendary` | สูงสุดในกลุ่มปกติ | `text-gold` · `border-gold/60` (+ glow ได้) |
| `mythic` | เหนือระดับตำนาน (event/limited) | `text-iri-violet` · `border-iri-violet/60` |
| `divine` | สูงสุดของระบบ (divine content) | `text-iri-champagne` · `border-iri-champagne/70` |

**กติกา**
- ค่าที่อนุญาตตรงกับ DB: `CHECK (rarity in ('common','uncommon','rare','epic','legendary','mythic','divine'))`
- ลำดับความหายาก (`rank`) ใช้เรียงใน UI: common 1 → divine 7 (ดู `src/types/inventory.ts`)
- **ห้ามสร้าง token สีใหม่เพื่อ rarity** — ใช้ token ที่มีอยู่ (canon ข้อ 4 ของ `PROJECT_CANON.md`: design tokens เป็นแหล่งเดียว)

---

## 4) ภาพ: `image_url` / `icon_url`

| รายการ | `icon_url` | `image_url` |
|---|---|---|
| ใช้ที่ | การ์ดในคลัง (grid), ตัวเลือกในฟอร์ม | หน้ารายละเอียดไอเทม, modal |
| อัตราส่วน | 1:1 | 3:2 หรือ 16:9 |
| ขนาดแนะนำ | 256×256 (ไม่เกิน 512) | 1280×720 (ไม่เกิน 1600) |
| ฟอร์แมต | `.webp` (fallback `.jpg`) | `.webp` / `.jpg` |
| ที่เก็บ V1 (D9) | `apps/divaparadises-web/public/` เช่น `/gifts/crown-3d.jpg` | เหมือนกัน |
| ที่เก็บอนาคต | Supabase Storage bucket `items` (`items/{code}/icon.webp`) — ต้องอนุมัติแยก | `items/{code}/cover.webp` |
| Fallback ใน UI | `icon_url ?? image_url` | `image_url ?? icon_url` |

- path ต้องขึ้นต้นด้วย `/` (public) หรือเป็น URL ของ Storage โปรเจกต์นี้เท่านั้น — **ห้าม external domain** (หลักเดียวกับ Phase 2D ที่ server ปฏิเสธ URL ภายนอก)
- ตั้งชื่อไฟล์แบบ kebab-case ตาม `code` โดยแทน `_` → `-` (เช่น `gift_crown` → `crown-3d.jpg`)

---

## 5) `metadata` (jsonb) — schema ที่อนุญาต

`metadata` ใช้เก็บ **ข้อมูลประกอบที่ไม่ต้อง query** (ห้ามเก็บสถานะสำคัญที่ต้องบังคับด้วย constraint)

| key | ชนิด | ใช้ทำอะไร | ตัวอย่าง |
|---|---|---|---|
| `asset` | string | path ไฟล์ต้นฉบับ (เทียบกับ `image_url`) | `"gifts/crown-3d.jpg"` |
| `series` | string | ชุด/คอลเลกชัน | `"celestial-set-01"` |
| `accent` | string | token สีเน้น (ต้องมีใน `tailwind.css`) | `"iri-gold"` |
| `source` | string | ที่มา (`gift-showcase`, `achievement`, `event`, `onboarding`, `system`) | `"gift-showcase"` |
| `effect` | string | ผลของไอเทม consumable (`energy`, `exp`, `blessing`) | `"energy"` |
| `domain` | string | โดเมนต้นทางของไอเทมที่ไม่ใช่ inventory แท้ (ใช้กับ world-adjacent assets) — ค่าที่อนุญาต: `furniture` · `farming` · `pet` · `world` | `"furniture"` |
| `name_th` | string | ชื่อไทยสำหรับแสดงผล (ถ้าต้องการแยกจาก `name`) | `"มงกุฎแห่งรุ่งอรุณ"` |

**กติกา**
1. key ใหม่ต้องเป็น `snake_case` และเพิ่มในตารางนี้ก่อนใช้ (canon = แหล่งเดียว)
2. ห้ามเก็บ PII / ข้อมูลผู้ใช้ใน `metadata` ของ `item_definitions` (เป็น reference data สาธารณะ)
3. ขนาดรวม ≤ 2 KB ต่อแถว (ไม่บังคับด้วย DB — ตรวจที่ชั้นแอป)
4. `inventory_events.metadata` (ledger) **ต่างจาก** ของ `item_definitions` — และ **ถูกบังคับด้วย CHECK** (A1):

| key | ชนิด | ความยาว | ผู้กำหนด |
|---|---|---|---|
| `source` | string | ≤ 50 | ผู้เรียก RPC (`admin` / `user` / `system` / `qa`) |
| `event` | string | ≤ 80 | ผู้เรียก RPC (ชื่อเหตุการณ์/งาน) |
| `campaign` | string | ≤ 80 | ผู้เรียก RPC (แคมเปญ) |
| `zone` | string | ≤ 40 | ผู้เรียก RPC (พื้นที่/โซน) |
| `reason` | string | ≤ 200 | ผู้เรียก RPC (คำอธิบายมนุษย์อ่าน) |
| `qty_before` / `qty_after` | number | — | **RPC เท่านั้น** (ห้ามผู้เรียกส่ง) |

- key อื่นนอกตารางนี้ → RPC ตอบ `INVALID_METADATA_KEYS` (22023) และ DB มี CHECK `inventory_events_metadata_keys` เป็นชั้นที่สอง
- ชนิด/ความยาวผิด → `check_violation` (23514)
- **ห้ามเก็บ** PII / ข้อมูลอ่อนไหว และห้ามใช้ metadata แก้ยอด (ยอดจริงอยู่ที่ `inventory_items`)

---

## 6) Lifecycle — ห้ามลบแถว

```text
draft (is_active = false)  →  active (is_active = true)  →  retired (is_active = false)
                                   ↑                              │
                                   └────── เปิดกลับได้ ───────────┘
```

| กฎ | เหตุผล |
|---|---|
| ห้าม `delete from item_definitions` เมื่อมี ledger อ้างอยู่ | FK `inventory_events.item_id` เป็น `on delete restrict` (บังคับโดย DB) |
| จะเลิกใช้ → `is_active = false` | RLS policy `is_active = true` ทำให้ผู้ใช้ไม่เห็นทันที · ประวัติยังอยู่ |
| แก้ `code` ไม่ได้ | ถูกอ้างจาก client/เอกสาร |
| แก้ `name`/`image_url`/`rarity` ได้ | ไม่กระทบ ledger (ledger อ้าง `item_id`) |

---

## 7) กติกาการแสดงผล (UI)

| บริบท | กฎ |
|---|---|
| การ์ดในคลัง | แสดง `icon_url → image_url`, ชื่อ `metadata.name_th ?? name`, badge rarity, จำนวน (`quantity`) ถ้า > 1 |
| เรียงลำดับ | `category` (ตามช่วง sort_order) → `sort_order` → `name` |
| ไอเทมที่ `is_active = false` | ไม่แสดงในคลังผู้ใช้ (RLS กรองแล้ว) แต่ยังอยู่ใน ledger |
| ไอเทมที่ `usable = false` | ไม่มีปุ่ม "ใช้" |
| ไอเทมที่ `equip` ได้ | เฉพาะหมวด `badge` · `title` · `avatar` (1 ชิ้น/หมวด · auto-unequip ตัวเดิม) · `gift`/`collectible`/`novel`/`music` **ไม่มี equip** |
| ภาษา | UI ไทยเป็นหลัก · `name` เป็นภาษาอังกฤษ (canon) + `metadata.name_th` เสริม |

---

## 8) Seed ปัจจุบัน — **20 ไอเทม (A5)**

| กลุ่ม | จำนวน | `code` (sort_order) |
|---|---|---|
| Gift | 9 | `gift_crown`(10) · `gift_dragon`(20) · `gift_fairy`(30) · `gift_flower`(40) · `gift_heart`(50) · `gift_star`(60) · `gift_birthday`(70) · `gift_founder`(80) · `gift_welcome`(90) |
| Badge | 3 | `badge_owner`(100) · `badge_verified`(110) · `badge_early_member`(120) |
| Collectible | 5 | `collectible_founder_coin`(200) · `collectible_divine_crystal`(210) · `collectible_scene_dragon`(220) · `collectible_scene_temple`(230) · `collectible_scene_forest`(240) |
| Consumable | 3 | `consumable_energy_potion`(500) · `consumable_exp_potion`(510) · `consumable_founder_blessing`(520 — รอ art) |

- asset ครบ 19/20 รายการ (ตรวจจาก `public/gifts|badge|coin|item`)
- `consumable_founder_blessing` ใช้ `image_url = null` → UI ต้องมี placeholder
- ยังไม่ seed `title` / `ticket` / `avatar` (ยังไม่มี UI) และไม่มี world items

---

## 9) Template สำหรับเพิ่มไอเทมใหม่

```sql
-- เพิ่มผ่าน service_role / postgres เท่านั้น (authenticated ไม่มีสิทธิ์เขียน)
insert into public.item_definitions
  (code, name, description, category, rarity, image_url, icon_url,
   sort_order, stackable, max_stack, tradable, usable, is_active, metadata)
values
  ('badge_founder', 'Founder', 'แบดจ์ผู้ร่วมก่อตั้ง Divaparadises',
   'badge', 'legendary', '/badge/founder.webp', '/badge/founder.webp',
   100, true, null, false, false, true,
   '{"source":"event","series":"genesis","accent":"iri-gold","name_th":"ผู้ร่วมก่อตั้ง"}'::jsonb)
on conflict (code) do update
  set name = excluded.name,
      description = excluded.description,
      rarity = excluded.rarity,
      image_url = excluded.image_url,
      icon_url = excluded.icon_url,
      sort_order = excluded.sort_order,
      metadata = excluded.metadata,
      updated_at = now();
```

### Checklist ก่อนเพิ่มไอเทมใหม่
- [ ] `code` ตรง regex + ขึ้นต้นด้วย category ที่ถูกต้อง
- [ ] `category` / `rarity` อยู่ในรายการที่อนุญาต
- [ ] `sort_order` อยู่ในช่วงของ category และไม่ซ้ำกับตัวอื่นในหมวด
- [ ] มีไฟล์จริงตาม path (ถ้าใช้ path `/gifts/...` ต้องมีใน `public/`)
- [ ] ค่า default ของ `stackable/usable/tradable` ตรงตาม canon §2
- [ ] `metadata` ใช้เฉพาะ key ที่อนุญาต
- [ ] ถ้าเป็นไอเทมทดสอบ → prefix `qa_` และลบทิ้งหลังทดสอบ

