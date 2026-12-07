# PHASE 3C.1 — Inventory Actions: Architecture Review

> **สถานะ:** ⏳ ANALYSIS ONLY — ยังไม่อนุมัติ implement · ไม่มี DDL · ไม่แตะ World/Housing/Wallet/Marketplace
> **วันที่:** 2026-12-04 · **Commit ก่อนหน้า:** `1e58c8a` (Phase 3A + 3B)
> **อ้างอิง:** `docs/PHASE_3C_ACTIONS_PLAN.md` (แผนของคุณ — **อ่านเท่านั้น ไม่แก้ไข**)
> **ขอบเขต:** Use Item · Equip Item · Unequip Item (+ Equipment slot V1)

---

## 1) Current State (ตรวจจาก DB + โค้ดจริง)

### 1.1 RPC ที่มีอยู่แล้ว (apply ใช้งานจริง)

| RPC | Signature | ทำอะไร | เขียน ledger? |
|---|---|---|---|
| `inventory_grant` | `(p_user uuid, p_item_code text, p_qty int, p_reason text, p_ref_type text, p_ref_id uuid, p_metadata jsonb)` | เพิ่มของ (staff ≥ 90) | ✅ `+qty` |
| `inventory_consume` | `(p_item_code text, p_qty int, p_metadata jsonb)` | ใช้ของ (ต้อง `usable = true`) | ✅ `-qty` |
| `inventory_set_equipped` | `(p_item_code text, p_equipped boolean)` | สวม/ถอด + auto-unequip หมวดเดียวกัน | ❌ **ไม่มี** |
| `inventory_revoke` | `(p_user uuid, p_item_code text, p_qty int, p_reason text, p_metadata jsonb)` | ตัดของ (staff ≥ 90) | ✅ `-qty` |
| `inventory_quantity` | `(p_user uuid, p_item uuid)` | internal | — |

### 1.2 สถานะโค้ด UI (Phase 3B)

- `InventoryDetailDialog` แสดงปุ่ม action แบบ **disabled** พร้อมข้อความ “จะเปิดใช้งานใน Phase 3C”
- `getActionState()` ตัดสิน: `usable` → Use · `category in (badge,title,avatar)` → Equip/Unequip · อื่น ๆ → View only
- `getInventory()` read-only · ไม่มี `.insert/.update/.rpc`

### 1.3 ข้อเท็จจริงสำคัญที่กระทบการออกแบบ

| # | ข้อเท็จจริง | ผลต่อ 3C |
|---|---|---|
| F1 | `inventory_items` มี `is_equipped boolean` + unique `(user_id, item_id)` + partial index `(user_id) where is_equipped` | **เพียงพอสำหรับ equip/unequip V1** (1 ชิ้น/หมวด) |
| F2 | `inventory_set_equipped` **ไม่เขียน ledger** | ขัดกับแผน §10 “No inventory mutation without ledger” และ §18 “Every mutation logged” |
| F3 | ledger CHECK: `delta <> 0` + reason ∈ (grant, purchase, consume, reward, admin_adjust, refund) | ถ้าต้อง log equip/unequip (delta = 0) **ต้องมี migration** |
| F4 | `inventory_consume` ลดจำนวนเท่านั้น — **ไม่ apply effect** (exp/energy) | “Use” ใน 3C = consume only · effect = เฟสหลัง (ต้องแตะ `profiles.exp/points`) |
| F5 | ไม่มีตาราง/คอลัมน์สำหรับ “title ที่กำลังใช้” หรือ “avatar frame” | ต้องอาศัย `is_equipped` เป็นแหล่งความจริง (ไม่ต้องแก้ schema) |
| F6 | RLS เป็น read-only ทั้ง 3 ตาราง (ไม่มี write policy) | mutation ทำได้เฉพาะผ่าน RPC (ถูกต้องแล้ว) |

---

## 2) Decision ที่ต้องเลือก (D3C-1 … D3C-9)

| # | คำถาม | ตัวเลือก | ค่าแนะนำ |
|---|---|---|---|
| **D3C-1** | เก็บสถานะ equip ที่ไหน | (a) `inventory_items.is_equipped` เดิม · (b) ตารางใหม่ `inventory_equipment` | **(a)** — V1 need = 1 ชิ้น/หมวด ซึ่ง RPC รองรับอยู่แล้ว · ไม่ต้อง migration · ลดความเสี่ยง |
| **D3C-2** | Ledger สำหรับ equip/unequip | (a) เพิ่ม reason `equip`/`unequip` + อนุญาต `delta = 0` (migration A8) · (b) ไม่ log (ตามสภาพปัจจุบัน) | **(a)** — ตรงแผน §10/§18 · ต้นทุนต่ำ (CHECK + RPC 2 ที่) |
| **D3C-3** | Use มีผลต่อ stat ไหม | (a) consume only · (b) apply effect (exp/energy) ทันที | **(a) ใน 3C** · (b) แยกเป็น 3C.6 (ต้องมี authz + ledger ฝั่ง profile) |
| **D3C-4** | ชั้นกลางรับ mutation | (a) Route Handlers `/api/inventory/*` (ตาม `/api/profile`) · (b) Server Actions | **(a)** — เข้ากับ pattern เดิม · ทดสอบด้วย curl ได้ · คุม error mapping ง่าย |
| **D3C-5** | Validation | (a) zod (ติดตั้งแล้ว ยังไม่ใช้) · (b) hand-rolled แบบ `profile/validation.ts` | **(a)** — เริ่มใช้ zod ตาม D6 ที่อนุมัติไว้ |
| **D3C-6** | UI อัปเดตหลัง mutate | (a) `router.refresh()` (server re-fetch) · (b) optimistic + client state | **(b) + (a)**: optimistic เพื่อความลื่น แล้ว refresh เพื่อความถูกต้อง |
| **D3C-7** | ยืนยันก่อนใช้ของ | (a) มี confirm dialog · (b) ใช้ทันที | **(a)** เฉพาะ `usable` (ของหายจริง) · equip/unequip ไม่ต้อง confirm |
| **D3C-8** | Title/Avatar แสดงที่ไหน | (a) derive จาก `is_equipped` (ไม่แก้ schema) · (b) เพิ่ม `profiles.title_id`/`frame_id` | **(a)** ก่อน · (b) พิจารณาเมื่อต้อง query/แสดงบ่อย |

---

## 3) Equip System Design (ตอบ §8 + §14 ของแผน)

### 3.1 สล็อต V1 (1 ชิ้น/หมวด)

| slot | category | จำนวน | บังคับด้วย |
|---|---|---|---|
| Badge | `badge` | 1 | RPC auto-unequip หมวดเดียวกัน |
| Title | `title` | 1 | เช่นเดียวกัน |
| Avatar | `avatar` (frame/cosmetic) | 1 | เช่นเดียวกัน |

> ⚠️ **ห้ามสับสน:** ไอเทม `avatar` = “กรอบ/ของแต่ง” **ไม่ใช่** รูปโปรไฟล์ · ห้ามเขียนทับ `profiles.avatar_url`

### 3.2 Flow (ใช้ RPC เดิม)

```text
เลือกไอเทม (badge/title/avatar)
  → POST /api/inventory/equip { itemCode, action: "equip" | "unequip" }
  → auth (session) → zod validate
  → RPC inventory_set_equipped(itemCode, true|false)
        ├─ ถอดชิ้นอื่นในหมวดเดียวกัน (auto)
        └─ (A8) เขียน ledger reason=equip/unequip, delta=0, qty_before=qty_after
  → { ok, item } → UI optimistic + router.refresh()
```

### 3.3 ทำไมไม่สร้าง `inventory_equipment` ตอนนี้

| เหตุผล | รายละเอียด |
|---|---|
| ซ้ำซ้อน | `is_equipped` + partial index รองรับ 1/หมวดอยู่แล้ว |
| ความเสี่ยงข้อมูล | ต้อง sync 2 ที่ (items + equipment) → เพี้ยนได้ |
| ไม่ต้อง migration | ลดความเสี่ยง deploy · ตรงหลัก “smallest possible change” |
| ขยายได้ภายหลัง | ถ้าต้องมีหลายสล็อต/หมวดเดียวหลายชิ้น → เพิ่ม `equipment_slot` หรือตารางใหม่ตอนนั้น (มีข้อมูลจริงให้ migrate ได้) |

**เงื่อนไขที่จะเปลี่ยนใจไปใช้ตาราง:** (1) ต้องมี >1 ชิ้นต่อหมวดพร้อมกัน (2) ต้องเก็บ slot ระบุชื่อ (3) ต้องมี equip history แบบ query เร็ว — ทั้ง 3 ยังไม่เกิดใน V1

---

## 4) Use Item Design (ตอบ §9)

```text
เปิด modal ของ consumable (usable = true, quantity > 0)
  → กด Use → confirm dialog ("ใช้ 1 ชิ้น? คงเหลือ N-1")
  → POST /api/inventory/use { itemCode, qty: 1 }
  → zod validate → RPC inventory_consume(itemCode, 1, metadata)
  → UI: quantity -1 (optimistic) → ถ้าเหลือ 0 แถวหาย → router.refresh()
```

| Validation (RPC เป็นผู้ตัดสินสุดท้าย) | error ที่คาด |
|---|---|
| ไม่มี session | `NOT_AUTHENTICATED` (28000) |
| ไอเทมไม่มีใน catalog | `UNKNOWN_ITEM` |
| `is_active = false` | `ITEM_INACTIVE` |
| `usable = false` | `ITEM_NOT_USABLE` |
| ไม่ได้เป็นเจ้าของ | `ITEM_NOT_OWNED` |
| จำนวนไม่พอ | `INSUFFICIENT_QUANTITY` |

**ไม่ทำใน 3C:** apply effect (exp/energy/points) — ต้องรอออกแบบผลของไอเทม + การเขียน `profiles` (D3C-3)

---

## 5) Ledger Design (ตอบ §10) — ต้องมี **A8**

### 5.1 ปัญหา

`inventory_set_equipped` ไม่เขียน ledger (F2) → ถ้าปล่อยไว้ จะขัดกฎ canon “No inventory mutation without ledger”

### 5.2 ทางแก้ที่แนะนำ: A8 (migration เล็ก)

```sql
-- ===== DRAFT — ยังไม่ apply / ยังไม่อนุมัติ =====
-- 1) อนุญาต delta = 0 เฉพาะ reason equip/unequip
alter table public.inventory_events
  drop constraint if exists inventory_events_delta_check;

alter table public.inventory_events
  add constraint inventory_events_delta_check
  check (delta <> 0 or reason in ('equip', 'unequip'));

-- 2) ขยาย reason ที่อนุญาต
alter table public.inventory_events
  drop constraint if exists inventory_events_reason_check;

alter table public.inventory_events
  add constraint inventory_events_reason_check
  check (reason in ('grant','purchase','consume','reward','admin_adjust','refund','equip','unequip'));
```

**ผลกระทบ**
- ตารางเดิม / ข้อมูลเดิม: ไม่กระทบ (แค่ผ่อน CHECK)
- RPC ที่ต้องแก้: `inventory_set_equipped` → เพิ่ม insert ledger (`delta = 0`, `qty_before = qty_after = quantity`)
- metadata ที่ใช้: `{"source":"user","event":"equip_item"}` / `{"source":"user","event":"unequip_item"}` (อยู่ใน allow-list แล้ว)
- rollback: A8-down = คืน CHECK เดิม **แต่ต้องแน่ใจว่าไม่มีแถว delta=0 หรือ reason ใหม่หลงเหลือ**

> ทางเลือกที่ไม่แนะนำ: log ด้วย delta ±1 ปลอม → **ผิด** (จะทำให้ reconcile เพี้ยน)

---

## 6) API Design (ตอบ §11)

| Endpoint | Body | RPC | สำเร็จ |
|---|---|---|---|
| `POST /api/inventory/use` | `{ itemCode: string, qty?: 1 }` | `inventory_consume` | `200 { ok:true, item }` |
| `POST /api/inventory/equip` | `{ itemCode: string, action: "equip" \| "unequip" }` | `inventory_set_equipped` | `200 { ok:true, item }` |

**หลักการ**
- ไม่รับ `userId` จาก client (ใช้ session)
- zod: `itemCode` = `/^[a-z0-9_]{3,60}$/` · `qty` = 1..99 · `action` enum
- zod error → `400` · RPC error → map ตามตาราง §6.3
- ไม่มี mutation ตรงบนตาราง (RLS ไม่มี write policy อยู่แล้ว)

### 6.3 Error mapping

| RPC error | HTTP | ข้อความไทย |
|---|---|---|
| `NOT_AUTHENTICATED` | 401 | กรุณาเข้าสู่ระบบใหม่ |
| `ITEM_NOT_OWNED` | 404 | ไม่พบไอเทมนี้ในคลังของคุณ |
| `ITEM_NOT_USABLE` | 400 | ไอเทมนี้ไม่สามารถใช้ได้ |
| `ITEM_INACTIVE` | 400 | ไอเทมนี้ถูกปิดใช้งานแล้ว |
| `INSUFFICIENT_QUANTITY` | 409 | จำนวนไอเทมไม่เพียงพอ |
| `UNKNOWN_ITEM` | 400 | ไม่พบไอเทมในระบบ |
| `FORBIDDEN` | 403 | ไม่มีสิทธิ์ทำรายการนี้ |
| อื่น ๆ | 500 | เกิดข้อผิดพลาด กรุณาลองใหม่ |

---

## 7) UI Changes (ตอบ §12)

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `InventoryDetailDialog.tsx` | เปิดปุ่ม action จริง · confirm เฉพาะ Use · แสดง pending/error/success (`role="status"` + `aria-live`) |
| `InventoryCard.tsx` | คง badge `Equipped` + optimistic quantity |
| `InventoryBrowser.tsx` | หลัง mutate → `router.refresh()` |
| ใหม่: `src/hooks/useInventoryAction.ts` | เรียก API · pending/error · optimistic update + rollback |
| ใหม่: `src/components/inventory/InventoryConfirmDialog.tsx` | ยืนยันการใช้ของ (D3C-7) |

**Accessibility ที่ต้องคงไว้:** dialog focus trap · Esc · `aria-live` แจ้งผล · ปุ่ม disabled ระหว่าง pending (กันดับเบิลคลิก)

---

## 8) Security Review (ตอบ §13)

| ประเด็น | มาตรการ |
|---|---|
| Cross-user mutation | RPC ใช้ `auth.uid()` ภายใน · ไม่รับ userId จาก client |
| Direct table write | ไม่มี write policy + ไม่มี grant → ทำไม่ได้ |
| Replay / double click | ปุ่ม disabled + RPC atomic (`for update`) |
| Rate limit | ⚠️ **ยังไม่มี** (ไม่มีตาราง rate limit ใน Supabase) |
| Enumeration | รับ `item_code` (ไม่ใช่ uuid) + RLS |
| Ledger tamper | ไม่มี UPDATE/DELETE grant |
| Service key | ไม่ใช้ฝั่ง client |
| CSRF | session cookie + POST-only + same-origin |

---

## 9) Database Impact

| รายการ | 3C (ถ้าอนุมัติ D3C-2a) |
|---|---|
| ตารางใหม่ | ❌ ไม่มี |
| คอลัมน์ใหม่ | ❌ ไม่มี |
| CHECK ที่แก้ | ✅ 2 ตัว (`delta`, `reason`) — A8 |
| RPC ที่แก้ | ✅ 1 ตัว (`inventory_set_equipped` + ledger) |
| RLS / grant | ❌ ไม่เปลี่ยน |
| ข้อมูลเดิม | ✅ ไม่ถูกแก้ |

**ถ้าไม่เอา D3C-2** → 3C ไม่ต้องแตะ DB เลย แต่จะขัด canon §10

---

## 10) Testing Strategy (ตอบ §17)

| # | ระดับ | การทดสอบ | เกณฑ์ |
|---|---|---|---|
| T1 | DB | `db:validate` + dry run A8 | exit 0 · rollback ไม่ทิ้งข้อมูล |
| T2 | RPC | equip → ledger `equip` (delta 0) · unequip → ledger `unequip` | แถว ledger ถูกต้อง |
| T3 | RPC | consume 3→2→1→0 | quantity + ledger `-1` ตรง |
| T4 | API | curl: use / equip / unequip / ไม่มี session | 200/401 ตามคาด |
| T5 | API negative | `usable=false` · เกินจำนวน · ของคนอื่น | 400/409 ตาม mapping |
| T6 | UI | CDP: Use → qty ลด · Equip → badge ขึ้น · Unequip → หาย | UI ตรง DB |
| T7 | UI | double-click ระหว่าง pending | ยิงครั้งเดียว |
| T8 | A11y | Enter/Space/Esc + `aria-live` | ผ่าน |
| T9 | Ledger | reconcile หลัง equip (delta 0 ต้องไม่ทำให้เพี้ยน) | เท่ากัน |
| T10 | Regression | `/dashboard`, `/profile`, `/notes`, `/dashboard/inventory` | 200 |
| T11 | Security | RLS/ACL/RPC เทียบ snapshot | ไม่เปลี่ยน (ยกเว้น A8) |

---

## 11) Phase Plan (สอดคล้อง §21)

| เฟส | งาน | สถานะ |
|---|---|---|
| **3C.1** | Architecture Review (เอกสารนี้) | ✅ เสร็จ |
| **3C.2** | ตัดสิน D3C-1…D3C-8 + RPC/API contract | ⏳ รออนุมัติ |
| **3C.3** | SQL A8 (review → dry run → apply) | ⏳ |
| **3C.4** | Implement API routes + hook + UI actions | ⏳ |
| **3C.5** | QA / Regression / Security + screenshots | ⏳ |

### สิ่งที่จะ **ไม่แตะ** ใน 3C
`World Foundation` · `Housing` · `Plots` · `Wallet` · `Marketplace` · `Trading` · `Pets` · `Farming`
> ทั้งหมดต้องมีตาราง/โดเมนของตัวเอง (canon §23) และ 3C ทำงานได้โดยไม่พึ่งพา

| เฟสย่อย (เพิ่ม) | งาน | สถานะ |
|---|---|---|
| **3C.6** | Action History (อ่าน `inventory_events` ของตัวเอง) — ตามแผน §3 | ⏳ ขึ้นกับ D3C-9 |

---

## 12) Risks

| # | ความเสี่ยง | ระดับ | mitigation |
|---|---|---|---|
| R1 | A8 ผ่อน CHECK → มี delta=0 ใน ledger | ต่ำ | ระบุ reason ชัด · reconcile ไม่เพี้ยน (delta 0 ไม่มีผล) |
| R2 | ใช้ของแล้ว effect ไม่เกิด (ผู้ใช้อาจคาดหวัง) | กลาง | UI ระบุชัดว่า “บริโภค” จนกว่า effect จะมา |
| R3 | Optimistic แล้ว RPC ล้มเหลว → UI เพี้ยน | กลาง | rollback state + `router.refresh()` |
| R4 | Double-click → consume 2 ครั้ง | กลาง | disable + RPC atomic |
| R5 | Title/Avatar ยังไม่แสดงที่โปรไฟล์ | ต่ำ | 3C แสดงใน inventory ก่อน (D3C-8b = งานถัดไป) |
| R6 | ไม่มี rate limit | กลาง | เพิ่มใน 3C.5 หรือก่อนเปิดสาธารณะ |

---

## 13) Acceptance Criteria (map กับ §18/§23)

```text
✅ Use Item (quantity ลด + ledger consume)
✅ Equip Item (is_equipped = true + ledger equip)
✅ Unequip Item (is_equipped = false + ledger unequip)
✅ Auto-unequip ชิ้นเดิมในหมวดเดียวกัน
✅ ปุ่มแสดงถูกต้องตาม usable/category/is_equipped
✅ Loading / Error / Success state
✅ ทุก mutation มี ledger (หลัง A8)
✅ RLS / ACL / RPC เดิมไม่เสีย (ยกเว้น A8)
✅ Responsive + Accessibility
✅ ไม่มี regression
✅ Canon compliant
```

---

## 14) Cross-Canon Gaps (เพิ่ม 2026-12-04 · อ่านครบ 4 เอกสาร)

> ที่มา: re-read `PHASE_3C_ACTIONS_PLAN.md` · `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` · `inventory-item-canon.md` · `phase3b-inventory-ui-plan.md` ร่วมกัน

### 14.1 F4 — Farming “Harvest → Inventory” ยังไม่มี mapping

canon §10 กำหนด flow `Seed → Plant → Grow → Harvest → Inventory → Sell` และ §13 ห้ามมี category `farming`
→ ผลผลิต/เมล็ดจะต้องอยู่ใน **1 ใน 9 หมวด** + `metadata.domain = "farming"`

| ของ | category | metadata ที่แนะนำ | หมายเหตุ |
|---|---|---|---|
| Seed (ปลูกได้ · ใช้แล้วหมด) | `consumable` | `{"domain":"farming","effect":"plant"}` | ใช้ `inventory_consume` เมื่อปลูก |
| Crop (ขายได้) | `collectible` | `{"domain":"farming","crop":true}` | เปิด `tradable` เมื่อมี marketplace |
| Pet egg | `consumable` | `{"domain":"pet","effect":"summon"}` | summon → `player_pets` (World domain) |
| Furniture | 1 ใน 9 (แนะนำ `collectible`) | `{"domain":"furniture"}` | วาง/เก็บ → `player_buildings`/`world_objects` |

**ข้อกำหนด:** ห้ามเพิ่ม category `farming` เข้า CHECK (ขัด canon §13) · `metadata.domain` ถูกเพิ่มใน item canon §5 แล้ว
**ต้องตัดสินก่อน:** Phase 3D (World) — ไม่กระทบ 3C

### 14.2 F5 — World Save (localStorage) vs Inventory (Supabase) — **BLOCKER ของ 3D**

| เอกสาร | ระบุ |
|---|---|
| canon §18–§20 | world save = `localStorage["diva-world"]` (+ backup/export/import JSON) |
| canon §25 Rule 3 | “furniture ต้องมีใน inventory ก่อนวาง” (ต้องตรวจ ownership) |
| ระบบจริง | inventory อยู่ใน **Supabase** (server + RLS + ledger) |

**ความเสี่ยง**
1. **Place โดยไม่มีของ** — ถ้า world state อยู่ client ทั้งหมด ลูกค้าปลอม state ให้มีเฟอร์นิเจอร์ได้ (แม้ inventory จะไม่มี)
2. **ข้ามอุปกรณ์** — inventory ตามบัญชี แต่ world หายเมื่อเปลี่ยนเครื่อง/ล้าง browser
3. **สองแหล่งความจริง** — “Store/Remove furniture” ต้อง sync กลับ inventory (ledger) จะเพี้ยนง่าย

**ทางเลือก**
| ทาง | ข้อดี | ข้อเสีย |
|---|---|---|
| **(a) ย้าย world state ไป server** (แนะนำ) | ความจริงชุดเดียว · ป้องกันโกง · ตรงกับ ledger | งานเพิ่มใน 3D (ตาราง world_*) |
| (b) คง localStorage + validate ownership ทุกครั้งที่ place/store ผ่าน API | เร็วต่อการพัฒนา | ยังโกง state อื่นได้ + ข้ามอุปกรณ์หาย |

**ผลต่อ 3C:** ❌ ไม่กระทบ (Use/Equip/Unequip เป็น server-side ทั้งหมด) · ⏳ ต้องตัดสินก่อนเริ่ม 3D

### 14.3 F6 — Action History (แผน §3 อยู่ใน scope แต่ 3C.1 เดิมยังไม่ครอบ)

**ข้อเท็จจริง:** RLS ของ `inventory_events` อนุญาตให้ผู้ใช้อ่านแถวของตัวเองอยู่แล้ว (`inventory_events_read_own`) → **ไม่ต้องแก้ DB**

**ข้อเสนอ UI (read-only)**
- ตำแหน่ง: แท็บ/ส่วน “ประวัติ” ในหน้า `/dashboard/inventory` หรือใน detail modal
- แสดง: `created_at` · `reason` · `delta` · `metadata.event` · `zone` · `campaign` · `qty_before` → `qty_after`
- โหลดเริ่มต้น 20 แถว + ปุ่ม “โหลดเพิ่ม” (`range()`), `aria-live` แจ้งจำนวน
- ต้องมี empty state (“ยังไม่มีประวัติ”)

**ข้อมูลที่ต้องใช้ (มีอยู่แล้ว):** `inventory_events` (user_id, item_id, delta, reason, metadata, created_at) + join `item_definitions(code,name)`

---

## 15) Decision เพิ่ม: D3C-9 — Action History

| # | คำถาม | ตัวเลือก | ค่าแนะนำ |
|---|---|---|---|
| **D3C-9** | ทำ Action History ใน 3C ไหม | (a) ทำเป็นเฟสย่อย **3C.6** ภายใน 3C · (b) เลื่อนไป 3D/4 | **(a)** — ตรงแผน §3 + ไม่ต้องแก้ DB (RLS พร้อม) · ทำหลัง 3C.5 QA ผ่าน |

> หมายเหตุ: ถ้าเลือก (a) จะเพิ่มงาน ~1 component + 1 query function (read-only) ไม่มี migration

---

## 16) Next Step

**รออนุมัติ:** `อนุมัติ D3C-1..D3C-9` (+ `อนุมัติ A8` ถ้าเลือก D3C-2a)

จากนั้น: **3C.3** SQL A8 (draft → dry run → apply) → **3C.4** implement → **3C.5** QA → **3C.6** Action History (ถ้าเลือก D3C-9a)

> ไฟล์นี้ **ยังไม่ commit** (untracked) · `docs/PHASE_3C_ACTIONS_PLAN.md` ของคุณ **ไม่ถูกแก้ไข**


