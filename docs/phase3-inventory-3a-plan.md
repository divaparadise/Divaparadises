# Phase 3A — Inventory Foundation: Execution Plan (ยังไม่ Apply)

> สถานะ: **⏳ พร้อม review — ยังไม่ apply · ไม่ commit · ไม่ push**
> วันที่: 2026-12-04 · อนุมัติแล้ว: D1–D9 + `icon_url` / `sort_order`
> ไฟล์ SQL: `docs/sql/20261204-inventory-3a-up.sql` · `docs/sql/20261204-inventory-3a-down.sql`

---

## 0) Dry Run Results (รันจริงบน Supabase — transaction + rollback)

| # | การทดสอบ | ผล |
|---|---|---|
| V1 | seed `item_definitions` | ✅ **20 แถว** (A5: gift 9 · badge 3 · collectible 5 · consumable 3) |
| V2 | 3 ตารางมี RLS | ✅ `t` ทั้ง 3 |
| V3 | policies | ✅ 3 policy (SELECT → `authenticated`) |
| V4 | table grants | ✅ `authenticated` = SELECT เท่านั้น · **ไม่มี `anon`** · `service_role` = ALL |
| V5 | function grants | ✅ RPC = `authenticated` + `service_role` · helper/trigger fn = `postgres` + `service_role` |
| R1 | `inventory_grant` (owner, staff) ×2 | ✅ `quantity = 2` |
| R2 | RLS เห็นเฉพาะของตัวเอง | ✅ owner = 1 แถว · ผู้ใช้อื่น = **0 แถว** |
| R3 | `inventory_consume` item `usable=false` | ✅ ปฏิเสธ `ITEM_NOT_USABLE: gift_crown` |
| R4 | equip crown → equip dragon | ✅ crown ถูกถอดอัตโนมัติ (`f`), dragon `t` |
| R5 | ผู้ใช้ level 0 เรียก `inventory_grant` | ✅ ปฏิเสธ `FORBIDDEN` (42501) |
| R6 | `authenticated` insert ตารางตรง | ✅ ปฏิเสธ (42501) |
| R7 | `authenticated` update ledger | ✅ ปฏิเสธ (42501) |
| R8 | `anon` อ่าน `item_definitions` | ✅ ปฏิเสธ (42501) |
| R9 | `inventory_revoke` 2 ชิ้น | ✅ แถวถูกลบ (`quantity = 0`) |
| R10 | ledger vs ยอดคงเหลือ | ✅ `ledger_sum = 1` = `owned_qty = 1` |
| D2 | รัน `up.sql` ซ้ำ (idempotency) | ✅ ไม่ error · items ยัง 6 · policies 3 |
| D5/D6 | รัน `down.sql` | ✅ ตาราง/ฟังก์ชัน/policy = **0 ทั้งหมด** |
| D7 | `up.sql` ใหม่หลัง down | ✅ สร้างใหม่ได้ (6 items) |
| POST | ตรวจ DB หลัง rollback | ✅ ตาราง public = 4 (`notes/profiles/roles/user_roles`) · `inventory%` functions = **0** |

### 0.1) Dry Run ชุด A1 (metadata) — `backups\_dryrun3-supabase.sql`

| # | การทดสอบ | ผล |
|---|---|---|
| A1-V2 | CHECK constraint ของ metadata | ✅ 4 ตัว: `_object`, `_keys`, `_types`, `_len` |
| A1-V3 | RPC signature | ✅ `grant(…,jsonb)` · `consume(text,int,jsonb)` · `revoke(…,jsonb)` |
| A1-R1 | grant + metadata 5 คีย์ | ✅ `quantity = 2` |
| A1-R2 | ledger metadata | ✅ `{source,event,campaign,zone,reason,qty_before:0,qty_after:2}` |
| A1-R3 | key ไม่อนุญาต (`foo`) | ✅ `INVALID_METADATA_KEYS` (22023) |
| A1-R4 | `source` เป็น number | ✅ `check_violation` (23514) `_metadata_types` |
| A1-R5 | `reason` ยาว 300 ตัว | ✅ `check_violation` (23514) `_metadata_len` |
| A1-R7 | consume + metadata | ✅ `qty_before = 3` → `qty_after = 2` |
| A1-R8 | consume เกินจำนวน | ✅ `INSUFFICIENT_QUANTITY` |
| A1-R9 | revoke + metadata | ✅ `2 → 0` · แถวถูกลบ |
| A1-R15 | ledger reconcile + สรุป 8 ฟิลด์ | ✅ `ledger_sum = owned_qty = 2` · metadata ครบทุกคีย์ |
| A1-POST | rollback | ✅ ตาราง = NULL · ฟังก์ชัน = 0 · policy = 0 |

> Dry run ชุดเดิม (R1–R10) และชุด idempotency/down (D1–D7) รันซ้ำหลัง A1 → **ผ่านทั้งหมด** (`_dryrun1-v3.log`, `_dryrun2-v3.log`)

**ข้อบกพร่องที่ dry run ตรวจพบและแก้แล้ว:** trigger function `inventory_touch_updated_at` เคยมี `EXECUTE` ให้ `PUBLIC/anon/authenticated` (ค่า default ของ Postgres) → เพิ่ม `revoke ... from public, anon, authenticated` · dry run รอบ 2 ยืนยัน ACL เหลือ `postgres` + `service_role` เท่านั้น

---

## 1) Backup Plan

### 1.1 ก่อน apply (บังคับ)

```powershell
Set-Location E:\Divaparadises
$ts = Get-Date -Format 'yyyyMMdd-HHmmss'
$url = '<DIRECT_URL จาก database/supabase-credentials.txt>'

# A) full custom-format dump (โครงสร้าง + ข้อมูลทุกตารางใน public)
& 'E:\Divaparadises\database\PostgreSQL\pgsql\bin\pg_dump.exe' $url `
    --schema=public --no-owner --no-privileges -Fc `
    -f "backups\pre-inventory-3a-$ts.dump"

# B) schema-only (อ่านง่าย ใช้ diff หลัง apply)
& '...\pg_dump.exe' $url --schema=public --schema-only --no-owner --no-privileges `
    -f "backups\pre-inventory-3a-$ts.schema.sql"

# C) snapshot catalog ที่ Phase 3A จะกระทบ (ก่อน/หลังเทียบกัน)
& '...\psql.exe' $url -P pager=off -c "select table_name from information_schema.tables where table_schema='public' order by 1;" `
  -c "select tablename, policyname, cmd, roles::text from pg_policies where schemaname='public' order by 1,2;" `
  -c "select proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' order by 1;" `
  > "backups\pre-inventory-3a-$ts.catalog.txt"
```

### 1.2 ตรวจว่า dump ใช้ได้จริง (ห้ามข้าม)

```powershell
& '...\pg_restore.exe' -l "backups\pre-inventory-3a-$ts.dump" | Select-Object -First 40
# ต้องเห็น TOC ของ notes / profiles / roles / user_roles
```

### 1.3 Retention
- เก็บใน `backups/` (gitignored) อย่างน้อย **30 วัน**
- ไฟล์ dump **ห้าม commit** (มีข้อมูลผู้ใช้จริง)

---

## 2) Verification Plan (หลัง apply — รันจริงทุกข้อ)

### 2.1 โครงสร้าง / สิทธิ์ (SQL)

| # | คำสั่ง | เกณฑ์ผ่าน |
|---|---|---|
| S1 | `select count(*) from public.item_definitions;` | `20` (A5) |
| S1b | `select category, count(*) … group by category;` | gift 9 · badge 3 · collectible 5 · consumable 3 |
| S1c | `select pg_get_constraintdef(oid) … item_definitions_category_check;` | มี 9 ค่า (A2) |
| S2 | `select relname, relrowsecurity from pg_class … item_definitions/inventory_items/inventory_events` | `t` ทั้ง 3 |
| S3 | `select tablename, policyname, cmd from pg_policies where tablename like any(...)` | 3 แถว · `cmd = SELECT` · roles = `{authenticated}` |
| S4 | `select grantee, table_name, string_agg(privilege_type, ',') …` | ไม่มี `anon` · `authenticated` = `SELECT` |
| S5 | `select proname, proacl … proname like 'inventory%'` | RPC 4 ตัว = `authenticated` · helper + trigger fn = ไม่มี PUBLIC/anon/authenticated |
| S6 | `select constraint_name from information_schema.table_constraints …` | มี `inventory_items_user_item_key` + CHECK ทั้งหมด |

### 2.2 RPC / RLS (ต้องใช้ session จริง)

| # | การทดสอบ | เกณฑ์ผ่าน |
|---|---|---|
| A1 | owner เรียก `inventory_grant(owner,'gift_crown',1)` ผ่าน `supabase.rpc` | คืนแถว · `quantity = 1` |
| A2 | ผู้ใช้ทั่วไป (level 10) เรียก `inventory_grant` | error `FORBIDDEN` (42501) |
| A3 | owner เรียก `inventory_consume('gift_crown',1)` | error `ITEM_NOT_USABLE` (seed ยังไม่ usable) |
| A4 | owner เรียก `inventory_set_equipped('gift_crown', true)` | `is_equipped = true` |
| A5 | owner เรียก `inventory_revoke(owner,'gift_crown',1,'admin_adjust')` | แถวถูกลบ · ledger มี `-1` |
| A6 | อ่าน `inventory_items` ด้วย JWT ผู้ใช้อื่น | 0 แถว |
| A7 | `anon` key อ่าน `item_definitions` / `inventory_items` | `permission denied` (401/42501) |
| A8 | `authenticated` พยายาม `insert/update/delete` ตรง | ถูกปฏิเสธทุกกรณี |
| A9 | ledger reconciliation: `sum(delta)` vs `sum(quantity)` | เท่ากัน |
| A10 | ลบ user ใน `auth.users` (ทดสอบบน test user) | `inventory_items`/`inventory_events` ถูกลบตาม (cascade) |

### 2.2.1) Metadata (A1) — เพิ่มในรอบ review

| # | การทดสอบ | เกณฑ์ผ่าน |
|---|---|---|
| M1 | `inventory_grant(..., '{"source":"admin","event":"e1","campaign":"c1","zone":"th","reason":"r"}'::jsonb)` | ledger มี 5 คีย์ + `qty_before`/`qty_after` ถูกต้อง |
| M2 | key ที่ไม่อนุญาต (`{"foo":"bar"}`) | `INVALID_METADATA_KEYS` (22023) |
| M3 | ชนิดผิด (`{"source":123}`) | `check_violation` (23514) |
| M4 | ยาวเกิน (`reason` 300 ตัว) | `check_violation` (23514) |
| M5 | `inventory_consume` + metadata | `qty_before` = ก่อนใช้ · `qty_after` = หลังใช้ |
| M6 | `inventory_revoke` + metadata | เช่นเดียวกับ consume |
| M7 | ไม่ส่ง metadata (ใช้ default) | `{}` + `qty_before`/`qty_after` เท่านั้น |

### 2.3 Regression (ต้องไม่กระทบของเดิม)

| # | การทดสอบ | เกณฑ์ผ่าน |
|---|---|---|
| G1 | `GET /profile`, `GET /dashboard` (ล็อกอิน) | 200 เหมือนก่อน apply |
| G2 | `PATCH /api/profile` | 200 |
| G3 | `select count(*) from public.roles/user_roles/profiles` | เท่ากับก่อน apply |
| G4 | Storage buckets `avatars`/`covers` | ยังอยู่ · policies ครบ 8 |

> 3A ไม่มีโค้ดแอป → ความเสี่ยงต่อผู้ใช้ระหว่าง apply = 0 (เฉพาะของใหม่)

---

## 3) Rollback Plan

### 3.1 ระดับการย้อนกลับ

| ระดับ | สถานการณ์ | วิธี | เวลา | ผลกระทบ |
|---|---|---|---|---|
| **L1 (แนะนำ)** | apply สำเร็จแต่ต้องการถอน Phase 3A | `psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f docs/sql/20261204-inventory-3a-down.sql` | < 5 วินาที | ลบ 3 ตาราง + 5 ฟังก์ชัน (ของใหม่เท่านั้น) |
| **L2** | apply ล้มกลางทาง / object ค้างครึ่งๆ | รัน `down.sql` ซ้ำ (idempotent: `drop … if exists`) แล้ว apply ใหม่ | < 30 วินาที | เท่ากับ L1 |
| **L3** | ข้อมูลเสียหายเกิน inventory (ไม่ควรเกิด) | restore จาก `backups/pre-inventory-3a-*.dump` ลง DB สำรอง → เทียบ → สลับ | 5–15 นาที | ทั้ง schema public |

### 3.2 เงื่อนไขก่อนตัดสินใจ L3
- ต้องมีหลักฐานว่า object/ข้อมูล **นอก** inventory เปลี่ยน (ซึ่ง 3A ไม่ได้แตะ)
- ต้องแจ้ง + ได้รับอนุมัติจากผู้ใช้ (เป็นงานระดับ production)

### 3.3 หลัง rollback (ต้องตรวจทุกครั้ง)

| # | คำสั่ง | เกณฑ์ผ่าน |
|---|---|---|
| RB1 | `select to_regclass('public.item_definitions') …;` | `NULL` ทั้ง 3 |
| RB2 | `select count(*) from pg_proc … proname like 'inventory%';` | `0` |
| RB3 | `select count(*) from pg_policies where tablename like any(array['item%','inventory%']);` | `0` |
| RB4 | `select table_name from information_schema.tables where table_schema='public';` | เหลือ 4 ตารางเดิม |
| RB5 | `/profile` · `/dashboard` · `/api/profile` | ทำงานปกติ |

> Dry run D5–D7 พิสูจน์แล้วว่า `down.sql` ทำงานได้ และ `up.sql` สร้างใหม่ได้หลัง down

---

## 4) Security Review

### 4.1 ตาราง `notes` (ตรวจตามคำสั่ง — **ยังไม่แก้**)

**สิ่งที่พบ (ข้อมูลจริง)**

| รายการ | ค่า |
|---|---|
| RLS | เปิด (`relrowsecurity = t`) · ไม่ forced |
| Policy | `public can read notes` — SELECT, role `anon`, `using (true)` (ตัวเดียว) |
| Grants | `anon` และ `authenticated` ได้ **ALL**: `SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER` |
| ข้อมูล | 3 แถว (ข้อมูลตัวอย่าง) |

**การประเมินความเสี่ยง**

| ความเสี่ยง | ระดับ | เหตุผล |
|---|---|---|
| anon เขียนข้อมูลผ่าน PostgREST | **ต่ำ** | RLS เปิดแต่ไม่มี policy สำหรับ INSERT/UPDATE/DELETE → ถูกปฏิเสธที่ชั้น RLS |
| anon `TRUNCATE` | **ต่ำ–กลาง** | TRUNCATE **ไม่ถูกคุมด้วย RLS** แต่ PostgREST ไม่ expose คำสั่งนี้ · ต้องมี DB credential จึงทำได้ |
| least privilege | **ต้องแก้** | grant กว้างกว่าที่ใช้จริง (เกินความจำเป็น) — ขัดหลัก least privilege ที่ใช้ใน Phase 2A.1/2B |
| ตารางตัวอย่างค้างใน production | **ต่ำ** | เป็นข้อมูล demo ไม่มี PII |

**ข้อเสนอ (ต้องอนุมัติแยก — ยังไม่รัน)**

```sql
-- ไฟล์ที่เสนอ: docs/sql/2026120x-notes-hardening-up.sql  (ยังไม่สร้าง)
revoke all on public.notes from anon, authenticated;
grant select on public.notes to anon, authenticated;
-- คง policy เดิม (SELECT only) · ไม่มี policy เขียน → deny by default
```

> หมายเหตุ: การ revoke ไม่กระทบหน้า `/notes` (อ่านอย่างเดียว) — ควรทำพร้อมกับ Phase 3A หรือแยกก็ได้

### 4.2 การ-hardening ของ Phase 3A (ทำแล้วในไฟล์ SQL)

| มาตรการ | รายละเอียด |
|---|---|
| deny by default | `revoke all … from anon, authenticated` แล้ว `grant select` เฉพาะที่ต้องใช้ |
| ไม่มี write policy | ตาราง inventory เขียนได้เฉพาะผ่าน RPC (security definer) หรือ `service_role` |
| `search_path` pin | ทุกฟังก์ชัน `set search_path = public` (กัน search_path hijack) |
| ตรวจสิทธิ์ในฟังก์ชัน | `inventory_grant`/`inventory_revoke` เช็ค `current_role_level() >= 90` |
| ระบุตัวผู้ใช้จาก session | `inventory_consume`/`set_equipped` ใช้ `auth.uid()` เท่านั้น (ไม่รับ user_id จาก client) |
| รับ `item_code` ไม่รับ `item_id` | ลดการยิง id เดา (uuid หาเดายาก/ไม่จำเป็น) |
| ledger immutable | ไม่มี grant UPDATE/DELETE · ไม่มี policy เขียน |
| helper ไม่ให้ client เรียก | `inventory_quantity`, `inventory_touch_updated_at` ถูก revoke จาก PUBLIC/anon/authenticated |
| atomic | ทุก RPC = 1 transaction · `for update` lock แถวเดิม · ledger + ยอด เปลี่ยนพร้อมกัน |

### 4.3 ความเสี่ยงคงเหลือ (ยอมรับ / ต้องติดตาม)

| # | ความเสี่ยง | แนวทาง |
|---|---|---|
| SR1 | RPC เป็น `security definer` (รันด้วยสิทธิ์ owner) — บั๊กในตรรกะอาจข้าม RLS | ตรวจ `auth.uid()` ทุกฟังก์ชัน + dry run เคสลบ (ทำแล้ว) |
| SR2 | ยังไม่มี rate limit / quota การได้ไอเทม | พิจารณาใน 3C/3D (ไม่เพิ่มตอนนี้) |
| SR3 | staff (level ≥ 90) แจกของได้ไม่จำกัด | ledger บันทึก `actor_id` ทุกครั้ง → ตรวจย้อนหลังได้ |
| SR4 | `is_equipped` บังคับที่ชั้น RPC เท่านั้น (ไม่มี DB constraint) | เขียนตรงทำได้เฉพาะ `service_role` — ยอมรับ |
| SR5 | ไม่มี moderation ของ `item_definitions` (staff เท่านั้นที่เขียนได้) | เพียงพอสำหรับ V1 |

---

## 5) RLS Design

### 5.1 ตารางสรุป policy

| ตาราง | RLS | Policy | Role | Command | Predicate |
|---|---|---|---|---|---|
| `item_definitions` | เปิด | `item_definitions_read_active` | `authenticated` | SELECT | `is_active = true` |
| `inventory_items` | เปิด | `inventory_items_read_own` | `authenticated` | SELECT | `user_id = auth.uid()` |
| `inventory_events` | เปิด | `inventory_events_read_own` | `authenticated` | SELECT | `user_id = auth.uid()` |

**ไม่มี policy สำหรับ INSERT / UPDATE / DELETE บนทั้ง 3 ตาราง** → เขียนตรงถูกปฏิเสธเสมอ (แม้ grant จะพลาด ก็ยังมี RLS เป็นชั้นที่สอง)

### 5.2 ตาราง grant (least privilege)

| Role | `item_definitions` | `inventory_items` | `inventory_events` |
|---|---|---|---|
| `anon` | — | — | — |
| `authenticated` | SELECT | SELECT | SELECT |
| `service_role` | ALL (bypass RLS) | ALL | ALL |
| `postgres` (owner) | ALL | ALL | ALL |

### 5.3 เหตุผลการออกแบบ

| การตัดสินใจ | เหตุผล |
|---|---|
| anon อ่านแคตตาล็อกไม่ได้ (D4) | ยังไม่มีหน้าร้านสาธารณะ · ลด attack surface · เปิดทีหลังได้ด้วย policy เพิ่ม 1 บรรทัด |
| ไม่มี write policy | บังคับให้ทุกการเปลี่ยนแปลงลง ledger ผ่าน RPC → ตรวจย้อนหลังได้ ไม่มี "ของโผล่" |
| `is_active = true` ใน policy | ไอเทมที่ปิดใช้งานหายจากคลังผู้ใช้ทันทีโดยไม่ต้องลบข้อมูล |
| ไม่มี policy ให้ staff อ่านของคนอื่น | V1 ยังไม่มีหน้าจัดการ · staff ใช้ `service_role` ผ่าน server-side เมื่อทำ 3D |
| `service_role` คงสิทธิ์เต็ม | จำเป็นสำหรับ backoffice/seed/แก้ข้อมูลฉุกเฉิน |

### 5.4 Threat model (ทดสอบแล้วใน dry run)

| สถานการณ์ | ผลที่ต้องเป็น | ผลทดสอบจริง |
|---|---|---|
| anon อ่าน/เขียน inventory | ถูกปฏิเสธ | ✅ R8 |
| ผู้ใช้ A อ่านคลังผู้ใช้ B | 0 แถว | ✅ R2 |
| authenticated insert/update/delete ตรง | ถูกปฏิเสธ | ✅ R6, R7 |
| ผู้ใช้ทั่วไปเรียก `inventory_grant` | FORBIDDEN | ✅ R5 |
| แก้/ลบ ledger | ถูกปฏิเสธ | ✅ R7 |
| client เรียก `inventory_quantity` | ถูกปฏิเสธ | ✅ V5 (ACL ไม่มี authenticated) |

---

## 6) RPC Design

### 6.1 รายการฟังก์ชัน

| ฟังก์ชัน | Args | คืนค่า | ผู้เรียก | Ledger |
|---|---|---|---|---|
| `inventory_quantity(p_user uuid, p_item uuid)` | 2 | `integer` | internal | — |
| `inventory_grant(p_user, p_item_code, p_qty=1, p_reason='grant', p_ref_type=null, p_ref_id=null, **p_metadata='{}'** )` | 7 | `inventory_items` | staff (level ≥ 90) | `+p_qty` + metadata |
| `inventory_consume(p_item_code, p_qty=1, **p_metadata='{}'** )` | 3 | `inventory_items` | เจ้าของ (`auth.uid()`) | `-p_qty` + metadata |
| `inventory_set_equipped(p_item_code, p_equipped=true)` | 2 | `inventory_items` | เจ้าของ | **ไม่เขียน** (state ไม่ใช่การได้/เสีย) |
| `inventory_revoke(p_user, p_item_code, p_qty=1, p_reason='admin_adjust', **p_metadata='{}'** )` | 5 | `inventory_items` | staff (level ≥ 90) | `-p_qty` + metadata |

### 6.2 Error codes

| ข้อความ | SQLSTATE | เกิดเมื่อ |
|---|---|---|
| `NOT_AUTHENTICATED` | 28000 | เรียก consume/equip โดยไม่มี session |
| `FORBIDDEN` | 42501 | ไม่ใช่ staff แต่เรียก grant/revoke |
| `USER_REQUIRED` | 22023 | `p_user` เป็น null |
| `INVALID_QUANTITY` | 22023 | `p_qty <= 0` หรือ null |
| `UNKNOWN_ITEM` | 22023 | `item_code` ไม่มีในแคตตาล็อก |
| `ITEM_INACTIVE` | 22023 | ไอเทมถูกปิดใช้งาน |
| `ITEM_NOT_USABLE` | 22023 | consume ไอเทมที่ `usable = false` |
| `ITEM_NOT_STACKABLE` | 22023 | ไอเทม `stackable = false` (V1 ยังไม่รองรับ instance) |
| `MAX_STACK_EXCEEDED` | 22023 | เกิน `max_stack` |
| `ITEM_NOT_OWNED` | 22023 | ไม่มีแถวในคลังของผู้ใช้ |
| `INSUFFICIENT_QUANTITY` | 22023 | มีน้อยกว่าที่จะใช้/ตัด |
| `INVALID_METADATA` | 22023 | `p_metadata` ไม่ใช่ JSON object |
| `INVALID_METADATA_KEYS` | 22023 | มี key นอกเหนือจาก `source,event,campaign,zone,reason` (เช่นพยายามส่ง `qty_before` เอง) |
| `check_violation` | 23514 | metadata ชนิด/ความยาวผิด (CHECK `inventory_events_metadata_types` / `_len`) |

### 6.2.1) Metadata convention (`inventory_events.metadata`) — บังคับด้วย CHECK

| key | ชนิด | ความยาว | ผู้กำหนด | ความหมาย |
|---|---|---|---|---|
| `source` | string | ≤ 50 | ผู้เรียก RPC | ที่มาของเหตุการณ์: `admin` · `user` · `system` · `qa` |
| `event` | string | ≤ 80 | ผู้เรียก RPC | ชื่องาน/เหตุการณ์ เช่น `e2e-run`, `newyear-2027`, `use-one` |
| `campaign` | string | ≤ 80 | ผู้เรียก RPC | แคมเปญ/โปรโมชัน (ถ้ามี) |
| `zone` | string | ≤ 40 | ผู้เรียก RPC | พื้นที่/โซน เช่น `th`, `global` |
| `reason` | string | ≤ 200 | ผู้เรียก RPC | คำอธิบายมนุษย์อ่าน (แยกจากคอลัมน์ `reason` ที่เป็น enum ของ ledger) |
| `qty_before` | number | — | **RPC** (อัตโนมัติ) | จำนวนก่อนเปลี่ยน — ห้ามผู้เรียกส่ง |
| `qty_after` | number | — | **RPC** (อัตโนมัติ) | จำนวนหลังเปลี่ยน — ห้ามผู้เรียกส่ง |

- CHECK `inventory_events_metadata_keys` กัน key แปลกปลอม (เพิ่ม key ใหม่ = ต้อง migration)
- CHECK `inventory_events_metadata_types` + `_len` กันชนิด/ความยาวผิด และขนาดรวม ≤ 4 KB
- **ความต่างของ `reason` 2 ระดับ:** คอลัมน์ `reason` = enum ปิด (`grant/purchase/consume/reward/admin_adjust/refund`) · `metadata.reason` = ข้อความอิสระอธิบายเหตุผล

### 6.3 ลำดับการทำงาน (ทุก RPC)

```text
1) ตรวจสิทธิ์ (auth.uid() / current_role_level())
2) ตรวจ input (null / ค่า <= 0 / reason ที่อนุญาต)
3) select แถวเป้าหมาย … for update      ← lock กันแข่งกัน
4) เปลี่ยน quantity (หรือ delete เมื่อเหลือ 0)
5) insert inventory_events (+/- delta, reason, actor_id)
6) return แถวใหม่            ← ทั้งหมดอยู่ใน transaction เดียวของฟังก์ชัน
```

### 6.4 ตัวอย่างการเรียก (หลัง apply)

```sql
-- staff แจกของ (พร้อม metadata convention)
select public.inventory_grant(
  '<uid>', 'gift_crown', 1, 'grant', null, null,
  '{"source":"admin","event":"welcome-2026","campaign":"launch","zone":"th","reason":"ของขวัญต้อนรับ"}'::jsonb
);

-- ผู้ใช้ใช้ของ (ต้อง usable = true)
select public.inventory_consume(
  'gift_crown', 1,
  '{"source":"user","event":"use-one","reason":"ใช้จากการ์ดในคลัง"}'::jsonb
);

-- ผู้ใช้สวมใส่
select public.inventory_set_equipped('gift_crown', true);

-- staff ตัดของ
select public.inventory_revoke(
  '<uid>', 'gift_crown', 1, 'admin_adjust',
  '{"source":"admin","event":"cleanup","reason":"ตัดของทดสอบ"}'::jsonb
);
```

### 6.5 ข้อจำกัดที่รู้ตัว (V1)

| ข้อจำกัด | ผล | แผน |
|---|---|---|
| ไม่รองรับไอเทม non-stackable (D2 = stack) | ใส่ของซ้ำจะเพิ่ม quantity | ถ้าต้องการ serial → เพิ่มตาราง instance ใน Phase ถัดไป |
| equip ไม่มี ledger | ตรวจย้อนหลังการสวมใส่ไม่ได้ | ถ้าต้องการ audit → เพิ่ม reason `equip` + ผ่อน CHECK `delta <> 0` (ต้องอนุมัติ) |
| ไม่มี transaction ของ wallet | ซื้อของยังไม่ได้ | Phase 3E |
| ไม่มี rate limit | staff/user เรียกถี่ได้ | Phase 3C/3D |

---

## 7) Seed Item Plan

### 7.1 รายการที่ seed — **20 ไอเทม (A5)** · asset จริงจาก `public/gifts|badge|coin|item`

**Gifts (9)** — `usable = false` · `max_stack = null`

| # | `code` | name | rarity | sort | asset |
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

**Badges (3)** — `max_stack = 1`

| # | `code` | name | rarity | sort | asset |
|---|---|---|---|---|---|
| 10 | `badge_owner` | Owner | legendary | 100 | `/badge/owner-badge.jpg` |
| 11 | `badge_verified` | Verified | epic | 110 | `/badge/VERIFIED_BADGE.jpg` |
| 12 | `badge_early_member` | Early Member | rare | 120 | `/badge/EARLY_MEMBER_BADGE.jpg` |

**Collectibles (5)**

| # | `code` | name | rarity | sort | asset |
|---|---|---|---|---|---|
| 13 | `collectible_founder_coin` | Founder Coin | legendary | 200 | `/coin/FOUNDER_COIN.jpg` |
| 14 | `collectible_divine_crystal` | Divine Crystal | epic | 210 | `/item/DIVINE_CRYSTAL.jpg` |
| 15 | `collectible_scene_dragon` | Dragon Scene | rare | 220 | `/gifts/scene-01.jpg` |
| 16 | `collectible_scene_temple` | Temple Scene | rare | 230 | `/gifts/scene-02.jpg` |
| 17 | `collectible_scene_forest` | Forest Scene | rare | 240 | `/gifts/scene-03.jpg` |

**Consumables (3)** — `usable = true`

| # | `code` | name | rarity | sort | max_stack | asset |
|---|---|---|---|---|---|---|
| 18 | `consumable_energy_potion` | Energy Potion | common | 500 | 99 | `/item/POTION/ENERGY_POTION.jpg` |
| 19 | `consumable_exp_potion` | EXP Potion | common | 510 | 99 | `/item/POTION/EXP_POTION.jpg` |
| 20 | `consumable_founder_blessing` | Founder Blessing | epic | 520 | 1 | ⚠️ `image_url = null` (รอ art) |

- `description` เป็นข้อความไทยสั้น ๆ (ดูใน SQL) · `icon_url = image_url` (D9)
- `metadata` ตาม canon §5 (`asset` / `series` / `source` / `accent` / `effect`)
- `usable = true` เฉพาะ 3 consumables → ใช้ทดสอบ `inventory_consume` ได้จริง

### 7.2 หลักการ seed

| หลัก | รายละเอียด |
|---|---|
| idempotent | `insert … on conflict (code) do update …` → รันซ้ำได้ ไม่เกิดแถวซ้ำ |
| ไม่ลบของเดิม | ถ้ามี `code` ตรงอยู่แล้วจะอัปเดตค่าให้ตรงสเปก (ชื่อ/rarity/ลำดับ) |
| ไม่แตะของผู้ใช้ | seed เฉพาะ `item_definitions` — ไม่สร้าง `inventory_items` ให้ใคร |
| asset ต้องมีจริง | `/gifts/{crown,dragon,fairy,flower,heart,star}-3d.jpg` มีอยู่ใน `public/` (ยืนยันจาก README §2.2) |
| ย้อนกลับได้ | `down.sql` ลบทั้งตาราง → seed หายไปพร้อมกัน |

### 7.3 คำสั่งตรวจหลัง seed

```sql
select code, name, rarity, sort_order, is_active
  from public.item_definitions
 order by sort_order;
-- ต้องได้ 20 แถว (gift 9 · badge 3 · collectible 5 · consumable 3)

select count(*) as dup_codes
  from (select code from public.item_definitions group by code having count(*) > 1) t;
-- ต้องได้ 0

select count(*) as seeded_gifts
  from public.item_definitions
 where category = 'gift' and is_active;
-- ต้องได้ 6
```

### 7.4 ไอเทมสำหรับทดสอบ `consume` (ไม่ seed — สร้างชั่วคราวใน dry run เท่านั้น)
ถ้าต้องการทดสอบ RPC consume จริงหลัง apply ให้สร้างไอเทมทดสอบผ่าน `service_role`/`postgres`:

```sql
insert into public.item_definitions (code, name, category, rarity, usable, max_stack)
values ('qa_potion', 'QA Potion', 'consumable', 'common', true, 5)
on conflict (code) do nothing;
-- ลบทิ้งหลังทดสอบ: delete from public.item_definitions where code = 'qa_potion';
```

---

## 8) Checklist ก่อนขออนุมัติ Apply

| # | รายการ | สถานะ |
|---|---|---|
| 1 | `inventory-3a-up.sql` เขียนเสร็จ (3 ตาราง · 5 RPC · trigger · RLS · grants · seed) | ✅ |
| 2 | `inventory-3a-down.sql` เขียนเสร็จ (idempotent) | ✅ |
| 3 | Backup Plan (§1) | ✅ |
| 4 | Verification Plan (§2) | ✅ |
| 5 | Rollback Plan (§3) | ✅ |
| 6 | Security Review (§4) — รวมผลตรวจ `notes` | ✅ |
| 7 | RLS Design (§5) | ✅ |
| 8 | RPC Design (§6) | ✅ |
| 9 | Seed Item Plan (§7) | ✅ |
| 10 | Dry run บน Supabase (up → RPC/RLS tests → up ซ้ำ → down → up → rollback) | ✅ ผ่านทุกข้อ |
| 10.1 | **A1 metadata** — dry run ชุด 3 (constraints · metadata 5 คีย์ · negative 3 เคส · consume/revoke · reconcile) | ✅ ผ่านทุกข้อ |
| 11 | DB จริงไม่ถูกแก้ (4 ตาราง · 0 inventory functions) | ✅ ยืนยันหลัง dry run |
| 12 | ยังไม่ commit / push | ✅ |
| 13 | **A2** — category 9 หมวด (gift/badge/collectible/consumable/novel/music/title/ticket/avatar) | ✅ implement + dry run (V1b/V1c) |
| 14 | **A5** — seed 20 รายการ | ✅ implement + dry run (V1 = 20, distribution ตรง) |
| 15 | **A4** — notes hardening (up/down + dry run 4) | ✅ implement + dry run (N0–N6 ผ่าน · rollback คืนค่าเดิม) |

**รอคำสั่ง:** `อนุมัติ apply 3A` → ผมจะ (1) `pg_dump` ตาม §1 (2) apply `up.sql` ด้วย `--single-transaction` (3) รัน Verification §2 (4) รายงานผล + append work-log (ยังไม่ commit จนกว่าจะสั่ง)



