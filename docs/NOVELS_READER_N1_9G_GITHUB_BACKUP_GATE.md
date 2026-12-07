# NOVELS READER V1 — N1.9G GITHUB BACKUP GATE (Owner Decision)

> **สถานะ:** ✅ Owner Decision (Documentation) — ไม่ apply / ไม่ SQL execution / ไม่ DB change ในรอบนี้
> **วันที่:** 2026-12-08
> **อ้างอิง:** `NOVELS_READER_N1_9F_PRE_APPLY_VERIFICATION.md` (เดิมติด blocker Backup/PITR)
> **คำสั่งเจ้าของ:** เปลี่ยนเกตสำรองจาก “ยืนยัน Supabase backup / PITR” → **นำชุด apply ขึ้น GitHub แทน**

---

## 1) Decision

**ตัดสิน:** สำหรับ N1.9 apply package นี้ ใช้ **GitHub เป็นแหล่งสำรองหลักของ migration artifacts** แทนการยืนยัน Supabase automated backup / PITR ใน Dashboard

| เดิม (N1.9F) | ใหม่ (N1.9G) |
|---|---|
| Blocker: Backup/PITR ยืนยันไม่ได้ (API 403) | ✅ ยกเลิก blocker นี้ตามคำสั่งเจ้าของ |
| ต้องยืนยันใน Supabase Dashboard ก่อน apply | ✅ ใช้ commit บน `origin/main` เป็นหลักฐานสำรอง |

**ขอบเขตที่สำรองบน GitHub**
- `docs/sql/20261209-novels-n1-up.sql`
- `docs/sql/20261209-novels-n1-down.sql`
- เอกสารรีวิว N1.9 / N1.9A–N1.9F (+ เอกสารนี้)

**ไม่ครอบคลุม:** snapshot ของข้อมูล production ใน DB (ตาราง N1 ยังเป็นของใหม่/ยังไม่มีข้อมูล — ความเสี่ยงข้อมูลต่ำ)

---

## 2) GitHub Backup Evidence (freeze package)

| รายการ | ค่า |
|---|---|
| Remote | `https://github.com/divaparadise/Divaparadises.git` |
| Branch | `main` |
| up/down SQL commit | `488bce6` (`docs(novels): revise migration policies and dry-run readiness`) |
| N1.9F commit | `e18282f` (`docs(novels): add N1.9F pre-apply verification`) |
| up.sql sha256 | `E663A3DA4C5140AE9BAB6D78AE3649151FF870195A086A09F73A34C93B806C18` |
| down.sql sha256 | `251A68AE1826EFD6EE5AB9BE5F4CF084BC8BBD2760A8AB85C796E46AD8D3D268` |

> Rollback เชิง schema = รัน `down.sql` จาก commit/hash ชุดนี้ · ไม่พึ่ง PITR สำหรับเฟสนี้

---

## 3) Impact on Apply Readiness

```text
N1.9F: NOT READY TO APPLY — blocker Backup/PITR unverified
N1.9G: READY TO APPLY (conditional) — PITR gate superseded by GitHub backup
```

**ยังต้องมีก่อน apply จริง**
1. คำสั่งเจ้าของ **อนุมัติ apply** ชัดเจน (แยกจากเอกสารนี้)
2. ใช้ apply package ที่ freeze ไว้ (hash ข้างต้น) — ห้ามแก้ draft หลัง freeze
3. Apply ด้วย `--single-transaction` + `ON_ERROR_STOP` → post-verify P1–P7
4. (แนะนำ) ทดสอบ `down.sql` ใน transaction ก่อน

**ยังไม่รวมในรอบนี้:** สร้าง bucket `novel-covers` · N1.10 Reader UI

---

## 4) Non-Goals

- ไม่ apply SQL ในรอบนี้
- ไม่เปลี่ยนเนื้อหา up/down ที่ freeze แล้ว
- ไม่บังคับเปิด PITR (เจ้าของเลือก GitHub gate แทนสำหรับ N1.9)

---

*เอกสารนี้เป็นการตัดสินของเจ้าของ (Documentation Only) — apply จริงต้องรอคำสั่งอนุมัติแยก*
