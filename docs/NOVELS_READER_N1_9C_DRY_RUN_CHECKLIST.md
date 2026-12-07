# NOVELS READER V1 — N1.9C FINAL DRY RUN CHECKLIST

> **สถานะ:** 📘 Checklist (Documentation Only) — **ยังไม่ execute dry run / ไม่ apply**
> **Migration draft:** `docs/sql/20261209-novels-n1-up.sql` (revised N1.9B)
> **อ้างอิง:** N1.9A safety · N1.9B policy revision (`488bce6`)
> ⚠️ ทั้งหมดนี้คือ checklist สำหรับ "วันที่จะรัน" — ต้องได้รับอนุมัติก่อน

---

## 1) Preconditions (ต้องครบก่อนเริ่ม)
- [ ] อนุมัติ dry run จากเจ้าของ
- [ ] Direct DB URL (postgres/service role) พร้อม
- [ ] Backup / snapshot ล่าสุด
- [ ] ช่วง traffic ต่ำ (หรือ maintenance)
- [ ] `ON_ERROR_STOP=1` และรันใน **transaction เดียว** (rollback ทุกกรณี)
- [ ] ยืนยันว่า draft up.sql เป็น revised N1.9B (มี `novels_write_staff` / `chapters_write_staff`)

---

## 2) Execution Shape (ยังไม่รัน)
```text
psql "$DIRECT_URL" -v ON_ERROR_STOP=1
  begin;
  \i docs/sql/20261209-novels-n1-up.sql
  -- §3 verification + §4 negative tests
  rollback;
```
> ทุก seed data อยู่ใน transaction → rollback แล้วหายหมด

---

## 3) Verification Checks (ระหว่าง transaction)

| # | ตรวจ | คาดหวัง |
|---|---|---|
| V1 | `to_regclass` novels/chapters/bookshelf/reading_progress | ครบ 4 ตาราง |
| V2 | `pg_indexes` (4 index ที่กำหนด) | ครบ |
| V3 | `pg_constraint` (slug/format/unique/check) | ครบ |
| V4 | `pg_policies` | 6 policies (novels 2, chapters 2, bookshelf 1, progress 1) |
| V5 | grants | anon select novels/chapters · authenticated select+write · bookshelf/progress authenticated only |
| V6 | RLS enabled | ทั้ง 4 ตาราง `relrowsecurity = true` |

---

## 4) Negative Tests (ต้องเพิ่มตามคำสั่ง)

> ทุก test ทำใน transaction เดียวกัน (seed ด้วย postgres แล้ว test ด้วย role/claims)

### NT1 — anon-no-error
- **Setup:** seed novel published (P) + chapter published ใน P
- **Test:** `set local role anon; select count(*) from public.novels; select count(*) from public.chapters;`
- **Expected:** ✅ คิวรี **สำเร็จ ไม่ error** (ไม่เกิด permission denied บน has_role_level) · เห็นเฉพาะ published
- **Fail = BLOCKER** (B1 ยังไม่หาย)

### NT2 — non-staff-cannot-write
- **Setup:** non-staff uid (เช่น test user), claims ใส่ sub
  `set local role authenticated; set local request.jwt.claims = '{"sub":"<NON_STAFF_UUID>","role":"authenticated"}';`
- **Test:** `insert into public.novels(...)` (author=self, is_published=true) และ `update public.novels set is_published=true`
- **Expected:** ❌ **ถูกปฏิเสธ** (RLS staff-only) — insert/update error หรือ 0 rows
- **Fail = BLOCKER** (B2 ยังไม่หาย)

### NT3 — draft-hidden-from-anon
- **Setup:** seed novel draft (D, is_published=false) + chapter draft ใน D, และ chapter published ใน D
- **Test:** `set local role anon; select ... where id in (P,D);`
- **Expected:** anon **ไม่เห็น** D และ chapter ทั้งหมดของ D · ไม่ error

### NT4 — bookshelf-cross-user-denied
- **Setup:** userA (claims sub=A) insert bookshelf(novel P); userB (claims sub=B)
- **Test:** `set local role authenticated; set local request.jwt.claims='{"sub":"<B>"}'; select * from public.bookshelf;`
- **Expected:** userB เห็น **0 แถว** ของ A · update/delete ของ A → 0 rows
- (เสริม) ทำซ้ำกับ `reading_progress`

> หมายเหตุ: การจำลอง `auth.uid()` ใน psql ใช้ `request.jwt.claims` (Supabase) — ถ้า environment ไม่รองรับ ให้ทดสอบผ่าน PostgREST ด้วย session จริงของ 2 ผู้ใช้แทน

---

## 5) Cleanup / Rollback
- [ ] `reset role;` ก่อนจบ
- [ ] `rollback;`
- [ ] ตรวจ `to_regclass('public.novels')` = null (ทั้ง 4) · ไม่มี seed ค้าง

---

## 6) Pass Criteria (ต้องผ่านทั้งหมด)
- V1–V6 ผ่าน
- NT1 ผ่าน (anon no error, เห็นเฉพาะ published)
- NT2 ผ่าน (non-staff write ถูกปฏิเสธ)
- NT3 ผ่าน (draft ไม่โผล่ให้ anon)
- NT4 ผ่าน (bookshelf/progress ข้าม user ไม่ได้)
- rollback แล้วตารางหายครบ

---

## 7) Failure Handling
| อาการ | การจัดการ |
|---|---|
| NT1 error (permission denied function) | หยุด · ตรวจ policy ว่า anon ไม่เรียก has_role_level · rollback |
| NT2 insert สำเร็จ | หยุด · ตรวจ write policy ว่าเป็น staff-only · rollback |
| NT3 เห็น draft | หยุด · ตรวจ chapters_read_public / novels_read_public · rollback |
| NT4 เห็นข้าม user | หยุด · ตรวจ bookshelf_own / reading_progress_own · rollback |
| SQL error อื่น | transaction abort · rollback · แก้ draft |

---

## 8) Dry Run Readiness Verdict

```text
READY FOR DRY RUN — (pending approval)
  Draft (revised N1.9B) ✅ · B1/B2/W1 fixed ✅
  Verification plan (V1–V6) ✅
  Negative tests (NT1–NT4) ✅ ครบตามคำสั่ง
  Executed ❌ (ห้ามในรอบนี้) · Applied ❌
```

## 9) Final Recommendation
1. อนุมัติ **dry run** (transaction + rollback) ตาม checklist นี้
2. ถ้าผ่านครบ → ขออนุมัติ **apply migration** (แยกขั้น)
3. หลัง apply → สร้าง **bucket `novel-covers`** (แยกขั้น) → N1.10 Reader UI

---

*เอกสารนี้เป็น Checklist (Documentation Only) — ไม่มีการ execute dry run/apply SQL/DB changes/commit/push/deploy*
