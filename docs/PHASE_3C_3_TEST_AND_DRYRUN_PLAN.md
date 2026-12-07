# PHASE 3C.3 — Test Plan & Dry Run Plan

> **สถานะ:** ⏳ DRAFT (ยังไม่รัน) · ใช้กับ A8 + Use/Equip/Unequip + Action History
> **หลักฐานที่ต้องเก็บ:** log ทุกครั้งลง `backups/` + สรุปใน work-log

---

## 1) Dry Run Plan (A8 — ยังไม่ apply)

### 1.1 ไฟล์ที่ต้องสร้าง (temp · gitignored)
```text
backups/_dryrun-a8-up.sql        # begin; \i a8-up; tests; rollback;
backups/_dryrun-a8-mixed.sql     # begin; \i a8-up; \i a8-down; \i a8-up; rollback;
```

### 1.2 ขั้นตอน (ห้ามข้าม)

| # | ขั้น | คำสั่ง / เกณฑ์ |
|---|---|---|
| D1 | Backup ก่อน DDL | `pg_dump --schema=public -Fc -f backups/pre-a8-<ts>.dump` |
| D2 | ตรวจ preflight | `inventory_events` + `inventory_set_equipped` มีอยู่ |
| D3 | dry run UP (transaction) | `psql -f _dryrun-a8-up.sql` → `EXIT=0` |
| D4 | ตรวจ constraint ใหม่ | `delta_check` = `delta <> 0 or reason in ('equip','unequip')` · `reason_check` มี 8 ค่า |
| D5 | ตรวจ signature RPC | ยังเป็น `(text, boolean)` (ไม่เกิด overload ซ้ำ) |
| D6 | dry run MIXED (up → down → up) | `EXIT=0` และหลัง down กลับเป็น 6 reason / delta<>0 |
| D7 | ตรวจ DB จริงไม่ถูกแก้ | `pg_get_constraintdef` ยังเป็นค่าเดิมหลัง rollback |

### 1.3 Test ที่ต้องอยู่ใน `_dryrun-a8-up.sql` (transaction + rollback)

| # | เคส | ผลที่ต้องได้ |
|---|---|---|
| R1 | equip badge ที่มีอยู่ | `is_equipped = true` · ledger **1 แถว** `reason='equip'`, `delta=0`, `metadata.source='user'`, `qty_before = qty_after` |
| R2 | equip ซ้ำไอเทมเดิม | **ไม่มี** ledger เพิ่ม (idempotent) |
| R3 | equip badge อีกชิ้น (หมวดเดียวกัน) | ตัวเก่า `is_equipped=false` + ledger `unequip` (`source='system'`, `event='auto_unequip'`) + ledger `equip` ของตัวใหม่ = **2 แถว** |
| R4 | unequip | `is_equipped=false` + ledger `reason='unequip'`, `delta=0` |
| R5 | unequip ซ้ำ | ไม่มี ledger เพิ่ม |
| R6 | equip ไอเทมที่ไม่ได้เป็นเจ้าของ | `ITEM_NOT_OWNED` |
| R7 | equip ไอเทม `is_active=false` | `ITEM_INACTIVE` |
| R8 | เรียกโดยไม่มี session | `NOT_AUTHENTICATED` |
| R9 | consume ยังทำงานเดิม | `delta=-1` ledger ปกติ (ไม่ถูก A8 กระทบ) |
| R10 | reconcile | `sum(delta) = sum(quantity)` **ไม่เปลี่ยน** หลัง equip/unequip (delta 0) |
| R11 | CHECK กันค่าแปลก | insert ledger `delta=0, reason='grant'` → **ล้มเหลว** (23514) |
| R12 | CHECK กัน reason แปลก | insert `delta=5, reason='equip_weird'` → **ล้มเหลว** |

### 1.4 หลัง dry run (POST)
```sql
select count(*) from public.inventory_events where reason in ('equip','unequip');  -- 0
select pg_get_constraintdef(oid) … 'inventory_events_reason_check';               -- 6 ค่าเดิม
```

---

## 2) Test Plan (หลัง apply + implement)

### 2.1 DB / RPC (psql)

| # | เคส | เกณฑ์ |
|---|---|---|
| T1 | `db:validate` + `db:status` | exit 0 |
| T2 | equip/unequip → ledger | ตาม R1–R5 |
| T3 | auto-unequip ต่างหมวด | equip badge → equip title: badge **ยัง equipped** (คนละหมวด) |
| T4 | `max_stack`/quantity ไม่เปลี่ยนจากการ equip | quantity คงเดิม |
| T5 | ledger reconcile | เท่ากัน |
| T6 | RLS: ผู้ใช้อื่นอ่าน events ของ owner | 0 แถว |

### 2.2 API (curl + session จริง)

| # | เคส | เกณฑ์ |
|---|---|---|
| T7 | `POST /api/inventory/use` consumable | 200 · quantity ลด 1 |
| T8 | use ของ `usable=false` | 400 `ITEM_NOT_USABLE` |
| T9 | use เกินจำนวน | 409 `INSUFFICIENT_QUANTITY` |
| T10 | use ไม่มี session | 401 |
| T11 | `POST /api/inventory/equip` equip/unequip | 200 · `is_equipped` เปลี่ยน |
| T12 | equip ไอเทมของคนอื่น (itemCode ที่ไม่ได้ถือ) | 404 `ITEM_NOT_OWNED` |
| T13 | body ผิด schema (`itemCode = "Crown"`) | 400 (zod) |
| T14 | action แปลก (`"wear"`) | 400 (zod) |

### 2.3 UI (CDP + keyboard)

| # | เคส | เกณฑ์ |
|---|---|---|
| T15 | Use → confirm → quantity ลด + ข้อความสำเร็จ | ตรงกับ DB |
| T16 | Use จนหมด → การ์ดหายหลัง refresh | empty/ลดลงถูกต้อง |
| T17 | Equip badge → badge “Equipped” ขึ้น | ตรงกับ DB |
| T18 | Equip badge อีกชิ้น → ตัวเก่าถอด | UI + DB ตรง |
| T19 | Unequip → badge หาย | ตรง |
| T20 | double-click ระหว่าง pending | ยิงครั้งเดียว (ledger 1 แถว) |
| T21 | Error (เช่น ใช้ของที่ไม่ usable) → ข้อความไทย + ไม่ crash | role=alert/status |
| T22 | Keyboard: Enter/Space เปิด, Esc ปิด, Tab ถึงปุ่ม action | ผ่าน |
| T23 | Action History (3C.6) แสดง 20 แถวแรก + โหลดเพิ่ม | ผ่าน |

### 2.4 Regression

| # | เคส | เกณฑ์ |
|---|---|---|
| T24 | `/dashboard`, `/profile`, `/notes`, `/dashboard/inventory` | 200 |
| T25 | anon เข้า inventory | 307 |
| T26 | Storage buckets + 8 policies | ไม่เปลี่ยน |
| T27 | roles/user_roles counts | ไม่เปลี่ยน |

---

## 3) Acceptance Criteria (3C)

```text
Use
✅ consumable ใช้ได้ · quantity ลด · ledger 'consume' · เหลือ 0 → แถวหาย
✅ ใช้ของที่ usable=false / เกินจำนวน / ไม่มี session → error ตาม mapping

Equip
✅ badge/title/avatar สวมได้ · 1 ชิ้น/หมวด · auto-unequip ตัวเดิม
✅ ledger 'equip' (delta 0) + 'unequip' (auto, source=system)
✅ equip ซ้ำ = idempotent (ไม่มี ledger ซ้ำ)

Unequip
✅ ถอดได้ · ledger 'unequip' · ถอดซ้ำ = ไม่มี ledger เพิ่ม

Action History (3C.6)
✅ แสดงประวัติของตัวเองเท่านั้น (RLS) · โหลดเพิ่มได้ · empty state

Security / Data
✅ RLS / ACL / grant เดิมไม่เปลี่ยน (ยกเว้น CHECK/RPC ตาม A8)
✅ ไม่มี write policy ใหม่ · เขียนผ่าน RPC เท่านั้น
✅ sum(delta) = sum(quantity) ทุกจุดทดสอบ

Quality
✅ npm run verify = 0 (lint · type-check · build · tsc)
✅ ไม่มี regression หน้าเดิม
✅ screenshots: use / equip / unequip / history
```

---

## 4) หลักฐานที่ต้องส่งในรายงาน 3C.5

| รายการ | ไฟล์ |
|---|---|
| dry run log | `backups/dryrun-a8-<ts>.log` |
| apply log | `backups/inventory-a8-apply-<ts>.log` |
| verify log (DB) | `backups/verify-a8-<ts>.log` |
| API log | `backups/verify-3c-api-<ts>.log` |
| CDP log | `backups/verify-3c-ui-<ts>.txt` |
| screenshots | `docs/screenshots/inventory-use.png` · `-equip.png` · `-unequip.png` · `-history.png` |
| work-log | append entry 3C.5 |
