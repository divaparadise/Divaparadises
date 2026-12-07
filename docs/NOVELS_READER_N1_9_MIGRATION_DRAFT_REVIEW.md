# NOVELS READER V1 — N1.9 MIGRATION DRAFT + DRY RUN REVIEW

> **สถานะ:** 📘 Analysis/Documentation (DRAFT) — ยังไม่ apply/สร้างตาราง/สร้าง bucket/ไม่รัน dry run/ไม่ commit
> **Phase:** N1.9 (Database layer preparation)
> **Artifacts:** `docs/sql/20261209-novels-n1-up.sql` · `docs/sql/20261209-novels-n1-down.sql`
> **อ้างอิง:** N1.4 (schema) · N1.3/N1.5 (schema spec)

---

## 1) Migration Draft Review

### 1.1 Tables
| ตาราง | คอลัมน์สำคัญ | หมายเหตุ |
|---|---|---|
| `novels` | id, slug(unique), title, synopsis, author_id→auth.users, cover_url, status, category, is_published, timestamps | author/staff เขียน, public อ่าน published |
| `chapters` | id, novel_id→novels(cascade), slug, title, **content jsonb**, **content_version**, content_html, order_index, status, is_free, timestamps | draft/published, unique(novel_id,slug), unique(novel_id,order_index) |
| `bookshelf` | user_id→auth.users(cascade), novel_id→novels(cascade), created_at | PK(user_id,novel_id) read-own |
| `reading_progress` | user_id, novel_id, chapter_id→chapters(set null), position, updated_at | PK(user_id,novel_id) read-own |

### 1.2 Indexes
- `novels_pub_updated_idx (is_published, updated_at desc)` → catalog
- `novels_author_idx (author_id)`
- `chapters_novel_order_idx (novel_id, order_index)` → TOC/reader
- `reading_progress_updated_idx (user_id, updated_at desc)` → "อ่านต่อ"

### 1.3 Constraints
- slug format regex (novels `^[a-z0-9-]{3,120}$`, chapters `^[a-z0-9-]{1,120}$`)
- title length, order_index ≥ 0, content jsonb object (`jsonb_typeof='object'`), content_version ≥ 1
- unique novel slug; unique (novel_id, slug); unique (novel_id, order_index); position ≥ 0

### 1.4 Grants
- `novels`/`chapters`: `select` → anon + authenticated · `insert/update/delete` → authenticated (RLS คุมแถว)
- `bookshelf`/`reading_progress`: `select/insert/update/delete` → authenticated เท่านั้น

---

## 2) RLS Review

| Table | Policy | ผล |
|---|---|---|
| novels | `novels_read_published` (select anon/authenticated) | published หรือ author หรือ staff(≥90) |
| novels | `novels_write_author` (all authenticated) | author หรือ staff |
| chapters | `chapters_read` (select anon/authenticated) | published + novel published **หรือ** author/staff |
| chapters | `chapters_write` (all authenticated) | author/staff ของ novel |
| bookshelf | `bookshelf_own` | user_id = auth.uid() |
| reading_progress | `reading_progress_own` | user_id = auth.uid() |

**จุดต้องทดสอบ (negative):**
- anon เห็นเฉพาะ novel/chapter ที่ published
- author เห็น draft ของตัวเอง, ไม่เห็น draft คนอื่น
- user ทั่วไปแก้ novel/chapter ไม่ได้
- bookshelf/progress อ่านของคนอื่นไม่ได้

> หมายเหตุ: subquery ใน policy ของ `chapters` อ้าง `novels` ซึ่งมี RLS — Postgres จะบังคับ RLS ของ `novels` ใน subquery ด้วย (ออกแบบให้ published/author/staff ผ่าน)

---

## 3) Storage Proposal (แยกขั้น — ยังไม่สร้าง bucket)

> **ห้ามสร้าง bucket ใน N1.9** — เป็นขั้นแยกหลังอนุมัติ

- **Bucket:** `novel-covers` (public read)
- **Path:** `covers/{author_id}/{novel_id}.webp`
- **Policy (draft — ยังไม่ apply):**

```sql
-- DRAFT (แยก migration) — ต้องสร้าง bucket ก่อน
-- public read
create policy "novel-covers public read" on storage.objects
  for select to public
  using (bucket_id = 'novel-covers');

-- owner/staff write (W1 FIX: path = covers/{author_id}/{novel_id} → foldername[2] = author_id)
create policy "novel-covers write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'novel-covers'
              and (foldername(name)[2] = auth.uid()::text or public.has_role_level(90)));
-- (update/delete policies ทำนองเดียวกัน)
```

- จำกัดชนิด (webp/jpg/png) + ขนาด (≤ ~2 MB) ที่ชั้นแอป

---

## 4) Dry Run Plan (ยังไม่รัน)

**Preconditions:** อนุมัติแล้ว · direct DB URL (postgres/service) · backup/ snapshot · ช่วง traffic ต่ำ · `ON_ERROR_STOP`

### 4.1 ขั้นตอน (transaction + rollback)
```text
psql "$DIRECT_URL" -v ON_ERROR_STOP=1
  begin;
  \i docs/sql/20261209-novels-n1-up.sql
  -- verification (ด้านล่าง)
  rollback;
```

### 4.2 Verification queries (ระหว่าง transaction)
1. ตารางมีจริง: `to_regclass('public.novels')` … ครบ 4 ตาราง
2. indexes: `pg_indexes` มี 4 index ที่กำหนด
3. constraints: `pg_constraint` มี unique/check ที่ระบุ
4. policies: `pg_policies` มี 6 policies (novels 2, chapters 2, bookshelf 1, progress 1)
5. grants: `information_schema.role_table_grants` (anon select novels/chapters)

### 4.3 Negative RLS tests (ใน transaction)
```text
-- as postgres: seed ชั่วคราว
-- novel A (published), novel D (draft), chapter A1 (published in A), chapter D1 (draft in A)
set local role anon;
  select count(*) from public.novels;      -- expect: เฉพาะ published
  select count(*) from public.chapters;    -- expect: เฉพาะ published (+novel published)
reset role;
rollback;
```
- คาดหวัง: anon เห็นเฉพาะ published · user ทั่วไปแก้ไม่ได้ · bookshelf/progress ข้ามคนไม่ได้

### 4.4 หลัง rollback
- ตารางทั้ง 4 หายไป (ตรวจ `to_regclass` = null) · ไม่มีข้อมูลค้าง

---

## 5) Failure Recovery Plan

| กรณี | ผลกระทบ | การจัดการ |
|---|---|---|
| Migration failure (SQL error) | transaction abort → ไม่มีอะไรถูกบันทึก | `ON_ERROR_STOP` + rollback · แก้ draft · รัน dry run ใหม่ (ห้าม partial) |
| RLS failure (negative test ไม่ผ่าน) | เสี่ยงข้อมูลรั่ว | rollback ทันที · แก้ policy · ทดสอบซ้ำก่อน apply |
| Storage failure (bucket/policy) | ไม่กระทบ tables (แยกขั้น) | สร้าง bucket/policy แยก · retry · tables ยังใช้ได้ (แต่ไม่มีรูป) |
| Apply แล้วต้องถอย | ข้อมูลหายถ้า drop | backup ก่อน apply · รัน down.sql ใน transaction · verify tables = null |

**Rollback Procedure**
```text
psql "$DIRECT_URL" -v ON_ERROR_STOP=1 --single-transaction -f docs/sql/20261209-novels-n1-down.sql
-- verify: to_regclass('public.novels') is null ... (ทั้ง 4)
```
> ⚠️ down.sql = DROP TABLE → ข้อมูลหาย · ใช้เมื่อ rollback เท่านั้น · backup ก่อนเสมอ

---

## 6) PASS

- migration draft up/down ครบ 4 ตาราง + constraints/indexes/RLS/grants
- dry run plan (transaction + rollback) และ negative RLS test ชัดเจน
- failure recovery + rollback procedure ครบ
- storage แยกขั้น (ไม่ปนกับ table migration)

## 7) WARNING

- `anon` read เป็นสิทธิ์ใหม่ (เดิม profiles ปิด anon) → ต้องทดสอบ leak ให้แน่
- policy `chapters` พึ่ง RLS ของ `novels` ผ่าน subquery — ต้องทดสอบทั้ง author/staff/anon
- ไม่มี `updated_at` trigger — แอปต้อง set เอง
- `content_html` เป็น optional (ยังไม่ใช้)
- performance ของ policy subquery บน chapters (ทดสอบตอนมีข้อมูลจริง)
- storage bucket/policy ยังไม่สร้าง (แยกอนุมัติ)

## 8) BLOCKER (ก่อน apply)

- 🔴 **ห้าม execute/apply** จนกว่าอนุมัติ + เตรียม direct URL + backup
- 🔴 ยังไม่สร้าง bucket `novel-covers` (ขั้นแยก)
- 🔴 ถ้า negative RLS test ไม่ผ่าน → **ห้าม apply** จนแก้

---

## 9) Readiness Verdict

```text
READY FOR DRY RUN — (pending approval)
  Migration draft       : ✅
  RLS/constraints/index : ✅
  Dry run plan          : ✅
  Rollback plan         : ✅
  Executed dry run      : ❌ (ห้ามในรอบนี้)
  Storage bucket        : ❌ (แยกขั้น)
```

## 10) Final Recommendation

1. อนุมัติ **dry run** (transaction + rollback) — ยังไม่ apply จริง
2. เตรียม direct DB URL + backup + ช่วง traffic ต่ำ
3. รัน negative RLS tests ตาม §4.3 · ผ่านครบ → รายงานผล
4. จึงขออนุมัติ **apply migration** (แยกขั้น) แล้วจึงทำ **storage bucket** (แยกอีกขั้น)
5. หลัง apply → N1.10 Reader UI

---

*เอกสารนี้เป็น Analysis/Documentation (DRAFT) — ไม่มีการ apply SQL/สร้างตาราง/bucket/รัน dry run/commit/push/deploy*
