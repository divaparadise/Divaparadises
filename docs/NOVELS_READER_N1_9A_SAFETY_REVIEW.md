# NOVELS READER V1 — N1.9A MIGRATION SAFETY REVIEW

> **สถานะ:** 📘 Analysis Only — ไม่ apply/ไม่รัน dry run/ไม่แก้ SQL/ไม่ commit
> **Artifacts ที่ตรวจ:** `docs/sql/20261209-novels-n1-up.sql` · `...-down.sql` · `NOVELS_READER_N1_9_MIGRATION_DRAFT_REVIEW.md`
> **Commit ที่อ้างอิง:** `3251a6a`

---

## 1) Safety Findings

### 🔴 BLOCKER B1 — anon policy เรียก `has_role_level` ที่ anon ไม่มีสิทธิ์ EXECUTE
- **หลักฐาน:** `docs/sql/20261203-roles-2b-up.sql`
  - `revoke execute on function public.has_role_level(integer) from public, anon;` (บรรทัด 183)
  - `grant execute ... to authenticated;` (บรรทัด 190)
- **ปัญหา:** policy `novels_read_published` และ `chapters_read` ถูกประกาศ `to anon, authenticated` แต่ใช้ `public.has_role_level(90)` ในนิพจน์
  → เมื่อ anon query (มีแถวที่ต้องประเมิน branch นี้ เช่น draft) จะได้ `permission denied for function has_role_level`
- **ผล:** public read ของ novel/chapter อาจ **error** (ไม่ deterministic ตาม short-circuit)
- **แนวทางแก้ (ยังไม่ทำ):** แยก policy ตาม role
  - anon: `using (is_published = true)` (ห้ามเรียก has_role_level)
  - authenticated: `using (is_published = true or author_id = auth.uid() or has_role_level(90))`
  - chapters anon: `status='published' and exists(published novel)` (ไม่เรียก has_role_level)
  - **ไม่แนะนำ** ให้ grant execute บน has_role_level แก่ anon

### 🔴 BLOCKER B2 — write policy เปิดให้ authenticated ทุกคนเป็นผู้เขียน/เผยแพร่
- `novels_write_author` / `chapters_write` = `for all to authenticated using (author_id = auth.uid() or has_role_level(90))`
- **ปัญหา:** ผู้ใช้ที่ล็อกอินทุกคนสร้าง novel ของตัวเอง + ตั้ง `is_published = true` ได้ → ข้าม Creator Program (C4)
- **ขัดกับแผน N1:** "Owner-authored only"
- **แนวทางแก้:** N1 ระยะนี้จำกัด write เป็น staff เท่านั้น เช่น `using (public.has_role_level(90)) with check (public.has_role_level(90))` จนกว่า Creator Program/track พร้อม

### 🟡 WARNING
| # | ประเด็น | ผล |
|---|---|---|
| W1 | Storage draft ใช้ `foldername(name)[1] = auth.uid()` แต่ path = `covers/{uid}/{novel}` → ต้องเป็น **[2]** | policy จะไม่ตรง path (แก้ก่อนสร้าง bucket) |
| W2 | ไม่มี `updated_at` trigger | แอปต้อง set เอง ไม่งั้นค่าไม่ขยับ |
| W3 | `is_published` กับ `status` ไม่ผูกกัน | published=true + status=draft ทำได้ (integrity) |
| W4 | anon อ่าน `author_id` (uuid) ได้ | privacy เล็กน้อย |
| W5 | `bookshelf`/`reading_progress` อ้าง novel/chapter id ที่ยังมองไม่เห็นได้ (ถ้ารู้ uuid) | ความเสี่ยงต่ำ |
| W6 | `create table if not exists` + constraint เฉพาะตอน create | ถ้ามีตารางค้างบางส่วน → drift |
| W7 | `unique(novel_id, order_index)` | การสลับลำดับตอนต้องใช้ค่าชั่วคราว |
| W8 | `content jsonb` ไม่ถูก validate ที่ DB | เขียน invalid ได้ (renderer assertSafe ช่วยฝั่งแสดง) |
| W9 | ไม่มี index ที่ครอบ `chapters.status` | query published อาจกรองเพิ่ม (minor) |

### ✅ PASS
- up/down idempotent (`if not exists`, `drop policy if exists`)
- constraints/indexes ครบตาม N1.4
- RLS เปิดทุกตาราง + read-own สำหรับ bookshelf/progress
- dry run เป็น transaction+rollback (atomic), ON_ERROR_STOP
- down.sql drop ตามลำดับ FK ถูกต้อง (progress/bookshelf → chapters → novels)
- storage แยกจาก table migration
- ไม่มี destructive statement ใน up.sql

---

## 2) Negative Test Coverage (ต้องเพิ่ม)

| Test | สถานะ |
|---|---|
| anon อ่าน published ได้ **โดยไม่ error** (จับ B1) | ❌ ต้องเพิ่ม |
| anon ไม่เห็น draft | ✅ มีในแผน |
| authenticated non-staff สร้าง/เผยแพร่ไม่ได้ (จับ B2) | ❌ ต้องเพิ่ม |
| author เห็น draft ตัวเอง / ไม่เห็นของคนอื่น | ⚠️ ควรเพิ่ม |
| staff (≥90) เห็น/จัดการได้ | ⚠️ ควรเพิ่ม |
| bookshelf/progress ข้าม user ไม่ได้ | ✅ มีในแผน |

---

## 3) Dry Run Readiness

```text
NOT READY — (ต้องแก้ B1 + B2 ก่อน)
  Migration draft            : ✅
  RLS design                 : ⚠️ (B1 anon execute, B2 write scope)
  Storage policy             : ⚠️ (W1 path index)
  Dry run plan               : ✅
  Rollback plan              : ✅
  Negative coverage          : ⚠️ ขาด 2 เคสสำคัญ
```

> หากรัน dry run ตอนนี้: anon select test จะ error (B1) และ non-staff write test จะผ่านเกินสิทธิ์ (B2) → ยังไม่ควรเริ่ม dry run

---

## 4) Final Recommendation

1. **แก้ B1:** แยก policy anon/authenticated (anon ห้ามเรียก `has_role_level`)
2. **แก้ B2:** จำกัด write เป็น staff (N1) หรือ creator_tracks approved (อนาคต)
3. **แก้ W1:** storage path index เป็น `[2]` (ก่อนสร้าง bucket)
4. เพิ่ม negative tests: anon-no-error, non-staff-cannot-write
5. อัปเดต up.sql draft (ขั้นแยก) → review ซ้ำ → จึงอนุมัติ dry run

---

*เอกสารนี้เป็น Analysis (Documentation Only) — ไม่มีการ apply SQL/แก้ migration/รัน dry run/commit/push/deploy*
