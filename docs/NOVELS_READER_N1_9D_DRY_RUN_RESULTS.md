# NOVELS READER V1 — N1.9D DRY RUN RESULTS

> **สถานะ:** 📘 Dry Run Executed (Transaction + Rollback) — **ไม่มีอะไรถูก apply**
> **วันที่:** 2026-12-09
> **Target:** Supabase `otexdelnzlfzaqvjnbkt` (direct IPv6 5432)
> **Draft:** `docs/sql/20261209-novels-n1-up.sql` (revised N1.9B)
> **ผลรวม:** ✅ **PASS — ROLLBACK สมบูรณ์**

---

## 1) Execution Shape
```text
begin;
\i docs/sql/20261209-novels-n1-up.sql
-- V1–V6 verification
-- seed + NT1..NT4
rollback;
```
- `ON_ERROR_STOP=1` · transaction เดียว · จบด้วย `ROLLBACK`
- psql exit code = **0**

---

## 2) Verification Results

| Check | ผล | หมายเหตุ |
|---|---|---|
| V1 tables | ✅ ครบ 4 | novels/chapters/bookshelf/reading_progress |
| V2 indexes | ✅ | 11 index (รวม pkey/unique) — มี `novels_pub_updated_idx`, `novels_author_idx`, `chapters_novel_order_idx`, `reading_progress_updated_idx` |
| V3 constraints | ✅ | 23 constraints (pkey/unique/check/fk) ครบ |
| V4 policies | ✅ **8 policies** | novels 3 · chapters 3 · bookshelf 1 · progress 1 |
| V5 grants | ✅ | anon: SELECT novels/chapters · authenticated: SELECT+INSERT/UPDATE/DELETE · bookshelf/progress: authenticated |
| V6 RLS | ✅ | ทั้ง 4 ตาราง `relrowsecurity = true` |

> **หมายเหตุ V4:** checklist เดิมคาด 6 policies แต่หลัง split ตาม B1 ได้ **8** (ถูกต้อง) → แก้ expectation ใน checklist เป็น 8

---

## 3) Negative Test Results

| Test | ผล | หลักฐาน |
|---|---|---|
| **NT1 anon-no-error** | ✅ PASS | anon อ่าน novels=1, chapters=1 **โดยไม่ error** (เฉพาะ published) |
| **NT2 non-staff-cannot-write** | ✅ PASS | non-staff insert ถูก RLS บล็อก (`NT2 PASS`) |
| **NT3 draft-hidden-from-anon** | ✅ PASS | anon เห็น draft novel = 0, published = 1 |
| **NT4 bookshelf-cross-user-denied** | ✅ PASS | userB เห็น bookshelf ของ userA = 0 (`NT4 PASS`) |

---

## 4) Rollback Results

| ตรวจ | ผล |
|---|---|
| `to_regclass` ทั้ง 4 (ใน session) | ✅ null (ตารางหาย) |
| ตรวจซ้ำ connection ใหม่ | ✅ null ทั้ง 4 |
| leftover policies | ✅ **0** |
| seed data | ✅ ไม่เหลือ (ตารางถูก drop) |

**สรุป:** rollback สมบูรณ์ — ไม่มี table/policy/data ถูกบันทึกถาวร

---

## 5) PASS
- migration draft ทำงานได้จริงใน transaction
- B1 (anon) / B2 (staff-only) / W1 (storage index) — policy ผ่าน negative tests
- rollback สะอาด 100% (ไม่มีของค้าง)

## 6) WARNING
- V4 expectation เดิม 6 → จริง 8 (แก้ checklist)
- W2–W9 (non-blocking) ยังเหลือ: `updated_at` trigger · published/status coupling · author_id exposure · `create table if not exists` drift · unique order reorder · content DB validation
- storage bucket/policy ยังไม่สร้าง (ขั้นแยก)

## 7) BLOCKER
- ✅ ไม่มี blocker เชิง migration (dry run ผ่าน)
- ⚠️ ยัง **ห้าม apply** จนกว่าจะอนุมัติแยก + backup ก่อน apply จริง

---

## 8) Final Recommendation
1. อัปเดต checklist V4 = 8 policies
2. ขออนุมัติ **apply migration** (แยกขั้น, มี backup)
3. หลัง apply → สร้าง **bucket `novel-covers`** (แยกขั้น) → N1.10 Reader UI
4. พิจารณา W2–W9 ก่อนเปิด public

---

*เอกสารนี้บันทึกผล dry run — ไม่มีการ apply migration/สร้าง bucket/commit/push/deploy*
