# Phase 3A — Review Round #1 (Metadata · Amendment · Final Checklist)

> **สถานะ:** ⏳ review เท่านั้น — ไม่ apply · ไม่ commit · ไม่ push
> **วันที่:** 2026-12-04
> เอกสารที่เกี่ยวข้อง: `docs/sql/20261204-inventory-3a-up.sql` · `docs/sql/20261204-inventory-3a-down.sql` · `docs/phase3-inventory-3a-plan.md` · `docs/inventory-item-canon.md` · `docs/notes-security-hardening-plan.md`

---

## 1) ตรวจ `inventory_events.metadata`

**ผล: มีอยู่แล้ว** ✅

| หลักฐาน | ค่า |
|---|---|
| ไฟล์ | `docs/sql/20261204-inventory-3a-up.sql` **บรรทัด 106** |
| นิยาม | `metadata jsonb not null default '{}'::jsonb` |
| index | ไม่มี index บน jsonb (ตามการออกแบบ — ไม่ต้อง query) |
| dry run | สร้างตารางสำเร็จ · insert ผ่าน (default `{}`) |

**แต่พบช่องว่าง (gap):** RPC ทั้ง 3 ตัวที่เขียน ledger **ไม่ได้ส่งค่า `metadata`** → ทุกแถวที่เกิดจาก `inventory_grant` / `inventory_consume` / `inventory_revoke` จะเป็น `{}` เสมอ

| RPC | insert ปัจจุบัน | metadata |
|---|---|---|
| `inventory_grant` | `(user_id, item_id, delta, reason, reference_type, reference_id, actor_id)` | `{}` (default) |
| `inventory_consume` | `(user_id, item_id, delta, reason, actor_id)` | `{}` (default) |
| `inventory_revoke` | `(user_id, item_id, delta, reason, actor_id)` | `{}` (default) |
| `inventory_set_equipped` | ไม่เขียน ledger | — |

---

## 2) เสนอ Migration Amendment — **A1: `p_metadata` + บริบทอัตโนมัติ**

### 2.1 ทางเลือก

| ทาง | รายละเอียด | คำแนะนำ |
|---|---|---|
| **(a) แก้ `up.sql` ก่อน apply** | เพราะ 3A ยังไม่ apply → ไม่ต้องมี migration ซ้อน | ⭐ **แนะนำ** |
| (b) ไฟล์ amendment แยก หลัง apply | ใช้เมื่อ 3A apply ไปแล้วเท่านั้น | เก็บเป็น fallback |

### 2.2 สิ่งที่เปลี่ยน (patch ที่เสนอ)

**A1-1 · `inventory_grant`** — เพิ่มพารามิเตอร์ตัวสุดท้าย + เขียน metadata

```sql
create or replace function public.inventory_grant(
  p_user      uuid,
  p_item_code text,
  p_qty       integer default 1,
  p_reason    text    default 'grant',
  p_ref_type  text    default null,
  p_ref_id    uuid    default null,
  p_metadata  jsonb   default '{}'::jsonb      -- NEW
)
...
declare
  v_qty_before integer := 0;                    -- NEW
...
  v_qty_before := coalesce(v_row.quantity, 0);  -- ก่อน insert/update

  insert into public.inventory_events
    (user_id, item_id, delta, reason, reference_type, reference_id, actor_id, metadata)
  values (
    p_user, v_item.id, p_qty, p_reason, p_ref_type, p_ref_id, v_actor,
    coalesce(p_metadata, '{}'::jsonb)
      || jsonb_build_object('qty_before', v_qty_before, 'qty_after', v_row.quantity)
  );
```

**A1-2 · `inventory_consume`** — เพิ่ม `p_metadata jsonb default '{}'`

```sql
create or replace function public.inventory_consume(
  p_item_code text,
  p_qty       integer default 1,
  p_metadata  jsonb   default '{}'::jsonb       -- NEW
)
...
  insert into public.inventory_events (user_id, item_id, delta, reason, actor_id, metadata)
  values (
    v_uid, v_item.id, -p_qty, 'consume', v_uid,
    coalesce(p_metadata, '{}'::jsonb)
      || jsonb_build_object('qty_before', v_qty_before, 'qty_after', v_row.quantity)
  );
```

**A1-3 · `inventory_revoke`** — เพิ่ม `p_metadata jsonb default '{}'` (รูปแบบเดียวกับ consume)

### 2.3 ⚠️ ผลกระทบที่ต้องจัดการ: signature เปลี่ยน → ต้อง drop ของเดิม

`create or replace function` **ไม่สามารถ**เปลี่ยนรายการพารามิเตอร์ได้ (จะกลายเป็น overload ใหม่ + ฟังก์ชันเดิมยังอยู่) → ต้อง drop ก่อน:

```sql
-- ต้องอยู่ใน transaction เดียวกันกับ create ใหม่ (กันช่วงที่ฟังก์ชันหาย)
drop function if exists public.inventory_grant(uuid, text, integer, text, text, uuid);
drop function if exists public.inventory_consume(text, integer);
drop function if exists public.inventory_revoke(uuid, text, integer, text);

-- …ตามด้วย create ทั้ง 3 (เวอร์ชันใหม่) …

-- ⚠️ drop ทำให้ grant เดิมหาย → ต้อง grant ใหม่ทุกครั้ง
revoke all  on function public.inventory_grant(uuid, text, integer, text, text, uuid, jsonb) from public, anon;
revoke all  on function public.inventory_consume(text, integer, jsonb)                        from public, anon;
revoke all  on function public.inventory_revoke(uuid, text, integer, text, jsonb)             from public, anon;

grant execute on function public.inventory_grant(uuid, text, integer, text, text, uuid, jsonb) to authenticated;
grant execute on function public.inventory_consume(text, integer, jsonb)                       to authenticated;
grant execute on function public.inventory_revoke(uuid, text, integer, text, jsonb)            to authenticated;
```

> ทางเลือกที่ปลอดภัยกว่าเล็กน้อย: ใช้ **ชื่อใหม่** (`inventory_grant_v2`) แล้วค่อย drop ตัวเก่าในรอบถัดไป — แต่ในรอบนี้ 3A ยังไม่ apply จึงแนะนำ **แก้ up.sql ตรง ๆ** ไม่ต้องมีช่วงที่ฟังก์ชันหาย

### 2.4 ถ้าเลือกทาง (b): amendment file

```text
docs/sql/20261204-inventory-3a-amendment-01-up.sql
docs/sql/20261204-inventory-3a-amendment-01-down.sql   (สร้างฟังก์ชันเวอร์ชัน 6/2/4 พารามิเตอร์คืน)
```

### 2.5 ผลกระทบต่อของที่เขียนไว้แล้ว

| รายการ | ผล |
|---|---|
| `docs/phase3-inventory-3a-plan.md` §6.1 (ตาราง RPC) | ต้องเพิ่มคอลัมน์ `p_metadata` |
| Dry run scripts | ต้องเรียกด้วย signature ใหม่ (หรือใช้ default — เรียกแบบเดิมได้ถ้าใช้ positional ไม่เกิน 6 ตัว) |
| UI/API (3B/3C ยังไม่เขียน) | ไม่มีผล |
| `down.sql` | ต้องเพิ่ม `drop function if exists` เวอร์ชันใหม่ (7/3/5 พารามิเตอร์) |

### 2.6 ทางเลือกที่ **ไม่** ทำ (บันทึกไว้)
- ไม่เพิ่ม reason ใหม่ (`equip`) ในรอบนี้ — ถ้าต้องการ audit การสวมใส่ต้องอนุมัติแยก (ผ่อน CHECK `delta <> 0`)
- ไม่ย้าย `metadata` ไปเป็นคอลัมน์แยก (JSONB ยืดหยุ่นกว่า และไม่ต้อง query)

---

## 3) Inventory Item Canon — สรุป

สร้างไฟล์แล้ว: **`docs/inventory-item-canon.md`** ครอบคลุม

| # | หัวข้อ | สาระสำคัญ |
|---|---|---|
| 1 | `code` | `^[a-z0-9_]{3,60}$` · รูปแบบ `<category>_<slug>` · ห้ามเปลี่ยนภายหลัง |
| 2 | Category (6) | gift / badge / collectible / novel / music / consumable + ค่า default `stackable/usable/tradable/max_stack` + **ช่วง `sort_order`** (10–99, 100–199, 200–299, 300–399, 400–499, 500–599) |
| 3 | Rarity (4) | common/rare/epic/legendary + **token สีที่มีอยู่แล้ว** (`text-muted` / `text-iri-rose` / `text-iri-orchid` / `text-gold`) — ห้ามสร้าง token ใหม่ |
| 4 | ภาพ | `icon_url` 1:1 256² · `image_url` 3:2/16:9 1280×720 · webp/jpg · V1 = `public/`, อนาคต bucket `items` · fallback สองทาง |
| 5 | `metadata` | key ที่อนุญาต: `asset` / `series` / `accent` / `source` / `name_th` + กติกา (ไม่ PII · ≤ 2 KB · แยกจาก ledger metadata) |
| 6 | Lifecycle | draft → active → retired (`is_active`) · **ห้าม delete** (FK restrict) |
| 7 | การแสดงผล | icon→image fallback · เรียง category → sort_order → name · `usable=false` ไม่มีปุ่มใช้ · equip 1 ชิ้น/หมวด |
| 8 | Seed ปัจจุบัน | 6 ไอเทม gift |
| 9 | Template + checklist | ตัวอย่าง INSERT (badge) + 7 ข้อตรวจก่อนเพิ่มไอเทม |

---

## 4) Notes Security Hardening Plan — สรุป

สร้างไฟล์แล้ว: **`docs/notes-security-hardening-plan.md`**

| หัวข้อ | สรุป |
|---|---|
| **พบอะไร** | RLS เปิด + policy SELECT ตัวเดียว (anon `USING (true)`) · แต่ grant ให้ `anon`/`authenticated` = **ALL** (รวม `TRUNCATE`, `TRIGGER`, `REFERENCES`) — มาจาก default privileges ของ Supabase |
| **เสี่ยงจริงไหม** | anon เขียน/แก้/ลบ **ไม่ผ่าน** เพราะ RLS บล็อก (ไม่มี write policy) · `TRUNCATE` ไม่ถูกคุมด้วย RLS แต่ PostgREST ไม่ expose → **ต่ำ–กลาง** · ประเด็นหลักคือ **least privilege** |
| **แผน** | 1 migration เล็ก: `revoke all … from anon, authenticated;` → `grant select …` · คง policy เดิม · ไม่แตะ `service_role` |
| **ผลกระทบ** | หน้า `/notes` (อ่านอย่างเดียว) ไม่กระทบ · พฤติกรรม API ไม่เปลี่ยน |
| **ทดสอบ** | HN1 grants เหลือ SELECT · HN2 GET = 200/3 แถว · HN3–HN5 POST/PATCH/DELETE = 401/403 · HN6 หน้า `/notes` 200 · HN7 policy ไม่เปลี่ยน |
| **Rollback** | `grant all on public.notes to anon, authenticated;` (คืนสภาพเดิม — ไม่ปลอดภัย ใช้เฉพาะจำเป็น) |
| **สถานะ** | ⏳ ยังไม่อนุมัติ → ยังไม่สร้างไฟล์ SQL · แนะนำทำ **แยกจาก 3A** ให้เห็นผลทดสอบชัด |

---

## 5) Final Apply Checklist (Phase 3A)

> ใช้เมื่อได้รับคำสั่ง **"อนุมัติ apply 3A"** เท่านั้น · ทุกขั้นต้องผ่านก่อนไปขั้นถัดไป (ห้ามข้าม)

### ขั้น 0 — Preflight
| # | สิ่งที่ต้องยืนยัน | เกณฑ์ |
|---|---|---|
| 0.1 | `git status --short` | มีเฉพาะไฟล์ docs/SQL ที่ตั้งใจ |
| 0.2 | ยังไม่มีตาราง inventory | `select to_regclass('public.item_definitions')` = `NULL` |
| 0.3 | Phase 2B ยังอยู่ | `select to_regprocedure('public.current_role_level()')` ≠ NULL |
| 0.4 | อนุมัติ A1 (`p_metadata`) หรือยัง | ถ้ายัง → apply `up.sql` เวอร์ชันปัจจุบัน |

### ขั้น 1 — Backup (บังคับ)
```powershell
Set-Location E:\Divaparadises
$ts  = Get-Date -Format 'yyyyMMdd-HHmmss'
$url = '<DIRECT_URL>'
& 'E:\Divaparadises\database\PostgreSQL\pgsql\bin\pg_dump.exe' $url `
    --schema=public --no-owner --no-privileges -Fc -f "backups\pre-inventory-3a-$ts.dump"
& '...\pg_restore.exe' -l "backups\pre-inventory-3a-$ts.dump" | Select-Object -First 20
```
**เกณฑ์ผ่าน:** เห็น TOC ของ `notes`, `profiles`, `roles`, `user_roles`

### ขั้น 2 — Dry Run ซ้ำ (ยืนยันว่าไฟล์ล่าสุดยังผ่าน)
```powershell
& $psql -d $url -P pager=off -f backups\_dryrun-supabase.sql    # RPC/RLS suite
& $psql -d $url -P pager=off -f backups\_dryrun2-supabase.sql   # idempotency + down
```
**เกณฑ์ผ่าน:** `PSQL_EXIT=0` · R1–R10 OK · POST = NULL/0

### ขั้น 3 — Apply (single transaction)
```powershell
& $psql -d $url -v ON_ERROR_STOP=1 --single-transaction -f docs\sql\20261204-inventory-3a-up.sql
```
**เกณฑ์ผ่าน:** exit 0 (NOTICE “does not exist, skipping” เป็นปกติ)
**ถ้าล้มเหลว:** rollback อัตโนมัติ → ไป §6

### ขั้น 4 — Verification S1–S6
| # | คำสั่ง | เกณฑ์ |
|---|---|---|
| S1 | `select count(*) from public.item_definitions;` | 6 |
| S2 | `select relname, relrowsecurity from pg_class …` | `t` ทั้ง 3 |
| S3 | `select tablename, policyname, cmd, roles::text from pg_policies …` | 3 แถว · SELECT · `{authenticated}` |
| S4 | `select grantee, table_name, string_agg(privilege_type,',') …` | ไม่มี anon · authenticated = SELECT |
| S5 | `select proname, proacl from pg_proc … like 'inventory%'` | RPC 4 = authenticated · helper/trigger = postgres+service_role |
| S6 | `select constraint_name from information_schema.table_constraints …` | unique + CHECK ครบ |

### ขั้น 5 — RPC / RLS บนของจริง (A1–A10 · `phase3-inventory-3a-plan.md` §2.2)
**เกณฑ์ผ่าน:** ทุกกรณียกเว้นตรงตามที่ออกแบบ (`FORBIDDEN` / `ITEM_NOT_USABLE` / `ITEM_NOT_OWNED` / …)

### ขั้น 6 — Regression
| # | การทดสอบ | เกณฑ์ |
|---|---|---|
| G1 | `/profile`, `/dashboard` | 200 |
| G2 | `PATCH /api/profile` | 200 |
| G3 | `count(*) roles/user_roles/profiles` | เท่ากับก่อน apply |
| G4 | buckets `avatars`/`covers` + 8 policies | ยังครบ |

### ขั้น 7 — เก็บหลักฐาน + บันทึก
- [ ] append `docs/work-log.md` (ผล S1–S6 · A1–A10 · G1–G4)
- [ ] เก็บ log: `backups\inventory-3a-apply-<ts>.log`
- [ ] **ยังไม่ commit** จนกว่าจะสั่ง

---

## 6) Abort / Rollback Trigger

| สถานการณ์ | การกระทำ |
|---|---|
| ขั้น 1 backup ล้มเหลว | **หยุดทันที** — ห้าม apply |
| ขั้น 2 dry run ไม่ผ่าน | **หยุด** — แก้ SQL แล้วเริ่มใหม่ |
| ขั้น 3 apply error | psql rollback อัตโนมัติ → ตรวจ `to_regclass` ต้อง `NULL` |
| ขั้น 4–6 ตรวจไม่ผ่าน | รัน `docs\sql\20261204-inventory-3a-down.sql` แล้วรายงาน |
| กระทบข้อมูลเดิม (roles/profiles) | หยุด + รายงาน + พิจารณา restore dump (plan §3) |

---

## 7) สถานะรอบนี้

| รายการ | สถานะ |
|---|---|
| ตรวจ `inventory_events.metadata` | ✅ มีอยู่ (up.sql บรรทัด 106) แต่ RPC ไม่เขียนค่า |
| เสนอ amendment A1 (`p_metadata`) | ✅ เสนอแล้ว (2 ทางเลือก · แนะนำแก้ `up.sql` ก่อน apply) |
| Inventory Item Canon | ✅ `docs/inventory-item-canon.md` |
| Notes Security Hardening Plan | ✅ `docs/notes-security-hardening-plan.md` |
| Final Apply Checklist | ✅ §5 |
| Apply | ❌ ยังไม่ทำ |
| Commit / Push | ❌ ยังไม่ทำ |

---

## 8) ✅ อัปเดต: A1 อนุมัติและ implement แล้ว (2026-12-04)

**ผู้ใช้อนุมัติ A1** → เลือกทาง (a) แก้ `up.sql` ก่อน apply (ไม่มี migration ซ้อน)

### 8.1 สิ่งที่แก้จริง

| ไฟล์ | การเปลี่ยนแปลง |
|---|---|
| `docs/sql/20261204-inventory-3a-up.sql` | + `p_metadata jsonb default '{}'` ใน `inventory_grant` / `inventory_consume` / `inventory_revoke` · `drop function if exists <legacy sig>` ก่อนสร้างใหม่ · ตรวจ `INVALID_METADATA` / `INVALID_METADATA_KEYS` · เติม `qty_before`/`qty_after` อัตโนมัติ · CHECK 4 ตัวบน `inventory_events.metadata` (`_object`, `_keys`, `_types`, `_len`) · revoke/grant ใหม่ตาม signature ใหม่ |
| `docs/sql/20261204-inventory-3a-down.sql` | เพิ่ม `drop function if exists` ทั้ง **signature ใหม่ (jsonb)** และ **legacy** (6/2/4 พารามิเตอร์) |
| `docs/phase3-inventory-3a-plan.md` | §0.1 ผล dry run ชุด A1 · §2.2.1 ทดสอบ M1–M7 · §6.1 ตาราง RPC (+`p_metadata`) · §6.2 error codes · **§6.2.1 metadata convention** · §6.4 ตัวอย่าง · §8 checklist |
| `docs/inventory-item-canon.md` | §5.4 ตาราง convention ของ ledger metadata (5 คีย์ + 2 system keys) + กติกา |
| `backups\_dryrun3-supabase.sql` (ใหม่) | ชุดทดสอบ A1 บน Supabase (transaction + rollback) |

### 8.2 Dry Run ใหม่ทั้งหมด — ผ่านทุกชุด

| ชุด | ไฟล์ | ผล |
|---|---|---|
| 1 · RPC/RLS เดิม (R1–R10) | `backups\_dryrun-supabase.sql` → `_dryrun1-v3.log` | ✅ `DR1_EXIT=0` |
| 2 · idempotency + down (D1–D7) | `backups\_dryrun2-supabase.sql` → `_dryrun2-v3.log` | ✅ `DR2_EXIT=0` |
| 3 · **A1 metadata** (V1–V5, R1–R15) | `backups\_dryrun3-supabase.sql` → `_dryrun3-supabase.log` | ✅ `DR3_EXIT=0` |

**หลักฐานสำคัญจากชุด 3**

```text
metadata (grant)   : {"source":"admin","event":"e2e-run","campaign":"phase3a","zone":"th","reason":"dry run","qty_before":0,"qty_after":2}
metadata (consume) : {"event":"use-one","reason":"ทดสอบ consume","source":"user","qty_before":3,"qty_after":2}
metadata (revoke)  : qty_before 2 → qty_after 0 (แถวถูกลบ)
INVALID_METADATA_KEYS (22023) · check_violation (23514) ×2
ledger_sum = 2 = owned_qty = 2
POST rollback: tables NULL · functions 0 · policies 0
```

### 8.3 Signature สุดท้าย (ยืนยันจาก `pg_get_function_identity_arguments`)

```text
inventory_grant         (p_user uuid, p_item_code text, p_qty integer, p_reason text, p_ref_type text, p_ref_id uuid, p_metadata jsonb)
inventory_consume       (p_item_code text, p_qty integer, p_metadata jsonb)
inventory_revoke        (p_user uuid, p_item_code text, p_qty integer, p_reason text, p_metadata jsonb)
inventory_set_equipped  (p_item_code text, p_equipped boolean)
inventory_quantity      (p_user uuid, p_item uuid)
```


