# NOVELS READER V1 — N1.9B POLICY REVISION REVIEW

> **สถานะ:** 📘 Analysis + Draft Revision — ไม่ execute/ไม่ dry run/ไม่ apply/ไม่ commit
> **แก้ไข draft:** `docs/sql/20261209-novels-n1-up.sql` · `...-down.sql` · `NOVELS_READER_N1_9_MIGRATION_DRAFT_REVIEW.md` (storage index)
> **อ้างอิง:** N1.9A safety review (`faaf357`) · roles 2B grants

---

## 1) TASK 1 — B1: anon policy fix

**Old (problem):** policy เดียว `to anon, authenticated` ใช้ `public.has_role_level(90)` → anon ไม่มี EXECUTE (roles 2B revoke) ⇒ public read error

**New (separate by role):**

| Policy | Role | USING |
|---|---|---|
| `novels_read_public` | `anon` | `is_published = true` (ไม่เรียกฟังก์ชัน) |
| `novels_read_authed` | `authenticated` | `is_published OR author_id = auth.uid() OR has_role_level(90)` |
| `chapters_read_public` | `anon` | `status='published' AND exists(published novel)` |
| `chapters_read_authed` | `authenticated` | published OR novel.author = uid OR has_role_level(90) |
| `bookshelf_own` / `reading_progress_own` | `authenticated` | `user_id = auth.uid()` |

**หลัก:** policy ที่ `to anon` **ห้าม** อ้าง `has_role_level` (หรือฟังก์ชันที่ anon ไม่มี EXECUTE)

---

## 2) TASK 2 — B2: restrict N1 write access

**Old:** `for all to authenticated using (author_id = auth.uid() OR has_role_level(90))` → user ทุกคน publish ได้

**New (N1 staff only):**

| Policy | Role | USING / WITH CHECK |
|---|---|---|
| `novels_write_staff` | `authenticated` | `has_role_level(90)` |
| `chapters_write_staff` | `authenticated` | `has_role_level(90)` |

- **Owner (100) / Super Admin (90)** เขียนได้เท่านั้น (ตรงตาม "Owner-authored only")
- Future Creator Program → เปลี่ยนเป็น `creator_tracks.status='approved'` (ยังไม่ทำ)
- grant insert/update/delete to authenticated ยังคงอยู่ แต่ RLS จำกัดที่ staff

---

## 3) TASK 3 — W1: storage path index

- Path ที่ออกแบบ: `covers/{author_id}/{novel_id}.webp`
- `storage.foldername(name)` คืน **array ของโฟลเดอร์** (ไม่รวมชื่อไฟล์) = `['covers','{author_id}']`
- ดังนั้น ผู้เขียน = **`foldername(name)[2]`** (ไม่ใช่ `[1]`)
- ✅ แก้ snippet ใน `N1.9 draft review` แล้ว: `foldername(name)[2] = auth.uid()::text`

> ยืนยัน: **[1] = 'covers' (constant), [2] = author_id, ชื่อไฟล์อยู่นอก foldername**

---

## 4) TASK 4 — Old vs New vs Risk Reduction

| ประเด็น | Old Behavior | New Behavior | Risk Reduction |
|---|---|---|---|
| anon read | เรียก has_role_level → error | anon policy ไม่เรียกฟังก์ชัน | ✅ public read ทำงานได้แน่นอน |
| write scope | authenticated ทุกคน publish ได้ | staff (≥90) เท่านั้น | ✅ กันการเผยแพร่ก่อนมี Creator Program |
| storage path | `[1]` (ผิด) | `[2]` | ✅ policy ตรง path จริง |
| policy names | ชื่อเดิม | ชื่อใหม่ + drop legacy | ✅ idempotent/อัปเกรดได้ |
| down.sql | drop ชื่อเดิม | drop ทั้งชื่อใหม่ + legacy | ✅ rollback ครบ |

**ผลข้างเคียงที่ตั้งใจ:** non-staff authenticated อ่านได้เฉพาะ published (ไม่เห็น draft) — ถูกต้องสำหรับ N1

---

## 5) PASS

- B1 แก้ด้วยการแยก policy ตาม role (anon ไม่เรียก has_role_level)
- B2 จำกัด write เป็น staff (Owner/Super Admin) ตาม N1
- W1 ยืนยัน index `[2]` + แก้ snippet
- down.sql อัปเดตให้ drop policy ทั้งชื่อใหม่และ legacy
- draft ยังไม่ execute (ตามกฎ)

## 6) WARNING

- ยังเหลือ W2–W9 (updated_at trigger, published/status coupling, author_id exposure, drift, reorder unique, content validation) — ไม่บล็อก dry run แต่ควรจัดการตามลำดับ
- `chapters_read_authed` มี branch `novel.author = uid` เพื่อ future — N1 write เป็น staff จึงยังไม่มี non-staff author
- ต้องเพิ่ม negative tests: anon-no-error, non-staff-cannot-write

## 7) BLOCKER

- ✅ ไม่มี blocker เชิง policy เหลือ (B1/B2/W1 addressed ใน draft)
- ⚠️ ยัง **ห้าม execute/apply** จนกว่าอนุมัติ + backup + direct URL
- ⚠️ storage bucket ยังไม่สร้าง (ขั้นแยก)

---

## 8) Dry Run Readiness

```text
READY FOR DRY RUN — (pending approval)
  B1 anon policy      : ✅ fixed (split)
  B2 write scope      : ✅ staff-only
  W1 storage index    : ✅ [2]
  down.sql            : ✅ updated
  Negative tests      : ⚠️ ต้องเพิ่ม anon-no-error + non-staff-cannot-write
  Executed dry run    : ❌ (ห้ามในรอบนี้)
```

## 9) Final Recommendation

1. เพิ่ม negative tests ที่ขาด (anon-no-error, non-staff-cannot-write) ใน dry run plan
2. ขออนุมัติ **dry run** (transaction + rollback) — ยังไม่ apply
3. ผ่านครบ → ขออนุมัติ **apply migration** (แยกขั้น) → สร้าง **bucket** (แยกอีกขั้น)
4. หลัง apply → N1.10 Reader UI

---

*เอกสารนี้เป็น Analysis/Draft Revision (Documentation Only) — ไม่มีการ execute SQL/dry run/apply/commit/push/deploy*
