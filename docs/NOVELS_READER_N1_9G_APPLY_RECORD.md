# NOVELS READER V1 — N1.9G APPLY RECORD

> **สถานะ:** ✅ **APPLIED** (migration executed on production DB)
> **วันที่:** 2026-12-08 (local) · **Project:** `otexdelnzlfzaqvjnbkt`
> **วิธี:** `psql --single-transaction -v ON_ERROR_STOP=1 -f 20261209-novels-n1-up.sql`

---

## 1) Apply Package (frozen)
| รายการ | ค่า |
|---|---|
| up.sql commit | `488bce6` |
| up.sql sha256 | `E663A3DA4C5140AE9BAB6D78AE3649151FF870195A086A09F73A34C93B806C18` |
| down.sql sha256 | `251A68AE1826EFD6EE5AB9BE5F4CF084BC8BBD2760A8AB85C796E46AD8D3D268` |
| Pre-apply backup | `backups/n1_apply_pre_20261208-042641.sql` (51.1 KB, gitignored) |
| Down migration test | ✅ up → down → rollback (exit 0) ก่อน apply |

---

## 2) Apply Result
- `APPLY_EXIT = 0` (single transaction)
- ตาราง/policies/grants ถูก commit จริง

## 3) Post-Apply Verification (connection ใหม่)
| # | ตรวจ | ผล |
|---|---|---|
| P1 | tables | ✅ novels · chapters · bookshelf · reading_progress |
| P2 | policies | ✅ **8** |
| P3 | grants | ✅ anon SELECT (novels/chapters) · authenticated SELECT+write · bookshelf/progress authenticated-only |
| P4 | RLS enabled | ✅ true ทั้ง 4 |
| P5 | row counts | ✅ novels=0 · chapters=0 |
| P6 | existing data unchanged | ✅ roles=3 · user_roles=4 · profiles=2 · auth_users=2 (เท่าก่อน apply) |
| P7 | anon read | ✅ 0 rows **ไม่ error** (B1 fix ทำงาน) |

**VERIFY_EXIT = 0**

---

## 4) Notes
- W2–W9 ยังคงเหลือ (non-blocking): `updated_at` trigger · published/status coupling · author_id exposure · `create table if not exists` drift · unique order reorder · content DB validation
- **Storage bucket `novel-covers` ยังไม่สร้าง** (ขั้นแยก ก่อน Reader UI มีรูป)
- Rollback: `psql --single-transaction -f docs/sql/20261209-novels-n1-down.sql` (DROP TABLE → ข้อมูลหาย; ตอนนี้ยังไม่มีข้อมูล)

## 5) Next
1. สร้าง bucket `novel-covers` + policy (`foldername[2]`) — แยกขั้น
2. **N1.10 Novels Reader UI** (`/novels` → detail → reader → bookshelf/progress) + SEO
3. พิจารณา W2 (updated_at trigger) ใน migration ย่อยถัดไป

---

*เอกสารนี้บันทึกการ apply จริง — ไม่ได้ทำการ deploy เพิ่ม*