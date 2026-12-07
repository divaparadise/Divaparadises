# NOVELS READER V1 — N1.9F PRE-APPLY VERIFICATION

> **สถานะ:** 📘 Analysis Only — ไม่ apply / ไม่ SQL execution / ไม่ DB change
> **วันที่:** 2026-12-09 · **HEAD:** `d89dd3182f1e88bfe2141e0191ef57fabeaf14e5`

---

## 1) Backup Readiness

| ตรวจ | ผล |
|---|---|
| Supabase Management API (`GET /v1/projects/{ref}`) | ❌ **403 Forbidden** (token ไม่มีสิทธิ์) |
| `GET /v1/projects/{ref}/database/backups` | ❌ **403 Forbidden** |
| PITR enabled? | ❓ **UNKNOWN — ยืนยันไม่ได้จากสภาพแวดล้อมนี้** |
| Backup available / latest backup info | ❓ UNKNOWN (ต้องดูใน Dashboard) |

**สรุป:** ไม่สามารถยืนยัน backup/PITR ด้วย code ในรอบนี้ → **ต้องให้เจ้าของยืนยันใน Supabase Dashboard** (Settings → Database → Backups / PITR) ก่อน apply

> หมายเหตุ: ความเสี่ยงข้อมูลต่ำเพราะตารางทั้งหมดเป็น **ตารางใหม่ (ยังไม่มีข้อมูล)** แต่ยังต้องยืนยัน backup ตามมาตรฐาน

---

## 2) Direct Connection Readiness

| ตรวจ | ผล |
|---|---|
| TCP `db.<ref>.supabase.co:5432` | ✅ True (IPv6 `2406:da18:...`) |
| psql connect + transaction | ✅ พิสูจน์แล้วใน N1.9D dry run (begin/rollback สำเร็จ) |
| SSL | ✅ `sslmode=require` |
| DDL atomicity | ✅ single transaction (dry run ยืนยัน) |

**สรุป:** PASS — พร้อมใช้ direct connection สำหรับ apply

---

## 3) Down Migration Readiness (static review)

`docs/sql/20261209-novels-n1-down.sql`:
- [x] drop policies **ก่อน** ตาราง (รวมชื่อใหม่ N1.9B + legacy)
- [x] drop tables ตาม FK: `reading_progress` → `bookshelf` → `chapters` → `novels`
- [x] `drop ... if exists` (idempotent)
- [x] ไม่มี begin/commit (ผู้เรียกครอบ transaction)
- ⚠️ **ยังไม่เคย execute down** (dry run ทดสอบแค่ up + rollback)

**สรุป:** PASS เชิงโครงสร้าง · WARNING: แนะนำทดสอบ down ใน transaction ก่อน apply

---

## 4) Apply Package Freeze (record)

| รายการ | ค่า |
|---|---|
| HEAD commit | `d89dd3182f1e88bfe2141e0191ef57fabeaf14e5` (`d89dd31`) |
| up.sql last commit | `488bce6ca302735d339bfaecd7758c4b99e4af27` (`488bce6`) |
| down.sql last commit | `488bce6ca302735d339bfaecd7758c4b99e4af27` (`488bce6`) |
| up.sql sha256 | `E663A3DA4C5140AE9BAB6D78AE3649151FF870195A086A09F73A34C93B806C18` |
| down.sql sha256 | `251A68AE1826EFD6EE5AB9BE5F4CF084BC8BBD2760A8AB85C796E46AD8D3D268` |
| Migration version | N1.9B revised (B1 split · B2 staff-only · W1 `[2]`) |
| Review chain | N1.9A `faaf357` · N1.9B `488bce6` · N1.9C `7d77965` · N1.9D `db1c477` · N1.9E `d89dd31` |

> ต้อง apply **จาก commit/hash ชุดนี้เท่านั้น** — ถ้า draft เปลี่ยน ต้อง freeze ใหม่

---

## 5) PASS

- Direct connection พร้อม (TCP + dry run transaction)
- Down.sql โครงสร้างถูก (policy ก่อน, FK order ถูก, idempotent)
- Apply package freeze ครบ (commit + sha256 + version + review chain)
- Dry run ผ่าน (N1.9D)

## 6) WARNING

- down.sql ยังไม่เคย execute (แนะนำทดสอบก่อน)
- V4 policies = 8 (ไม่ใช่ 6)
- W2–W9 ค้าง (updated_at trigger ฯลฯ) — non-blocking
- storage bucket ยังไม่สร้าง (แยกขั้น)

## 7) BLOCKER

- 🔴 **Backup/PITR ยืนยันไม่ได้ (403)** → ต้องให้เจ้าของยืนยันใน Dashboard ก่อน apply
- 🔴 ต้องได้อนุมัติ apply ชัดเจน (แยกจาก dry run)
- 🔴 ต้องใช้ apply package ที่ freeze ไว้ (hash ข้างต้น) — ห้ามแก้ draft หลัง freeze

---

## 8) Apply Readiness Verdict

```text
NOT READY TO APPLY — (1 blocker: backup/PITR unverified)
  Direct connection    ✅
  Down migration (static) ✅ (execute ยังไม่ทดสอบ)
  Apply package freeze ✅
  Dry run              ✅
  Backup/PITR          ❌ UNKNOWN (403 — ต้องยืนยันใน Dashboard)
```

> เมื่อเจ้าของยืนยัน backup/PITR (และถ้าต้องการ ทดสอบ down) → เปลี่ยนเป็น **READY TO APPLY**

## 9) Final Recommendation
1. เจ้าของยืนยัน **Backup/PITR** ใน Supabase Dashboard (Settings → Database → Backups)
2. (แนะนำ) ทดสอบ **down.sql** ใน transaction
3. ล็อก apply package (hash ข้างต้น) + อนุมัติ apply
4. Apply ด้วย `--single-transaction` + `ON_ERROR_STOP` → post-verify P1–P7
5. แยกขั้น: สร้าง bucket `novel-covers` → N1.10 Reader UI

---

*เอกสารนี้เป็น Analysis (Documentation Only) — ไม่มีการ apply SQL/DB change/commit/push/deploy*
