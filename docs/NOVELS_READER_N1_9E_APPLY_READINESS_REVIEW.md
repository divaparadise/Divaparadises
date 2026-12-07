# NOVELS READER V1 — N1.9E APPLY READINESS REVIEW

> **สถานะ:** 📘 Analysis Only — **ไม่ apply / ไม่ SQL execution / ไม่ DB change**
> **บริบท:** Dry run ผ่าน (V1–V6, NT1–NT4, rollback ✅) — commit `db1c477`
> **Draft:** `docs/sql/20261209-novels-n1-up.sql` · `...-down.sql` (revised N1.9B)

---

## 1) Backup Requirements

| รายการ | สถานะ |
|---|---|
| Supabase automated backup / PITR | ⚠️ ต้องยืนยันว่าเปิดใช้งานในโปรเจกต์ |
| ตารางที่จะถูกสร้าง | ใหม่ทั้งหมด (ยังไม่มีข้อมูล) → ความเสี่ยงข้อมูลต่ำ |
| ตารางที่จะถูกแตะ | ไม่มี (migration แตะเฉพาะตารางใหม่) |
| `roles`/`user_roles`/`auth.users`/`profiles` | ไม่ถูกแตะ (ควร verify หลัง apply) |
| แนะนำ | `pg_dump --schema-only` ของ public ก่อน apply (เก็บไว้ rollback/เทียบ) |

> Backup เป็น **เงื่อนไขก่อน apply** — ต้องยืนยันก่อนอนุมัติ

---

## 2) Rollback Readiness

| รายการ | สถานะ |
|---|---|
| `down.sql` มีและ idempotent | ✅ |
| drop ตามลำดับ FK | ✅ (progress/bookshelf → chapters → novels) |
| **down.sql ยังไม่เคยรันทดสอบ** | ⚠️ dry run ทดสอบแค่ up + rollback (ไม่เคย execute down) |
| ผลของ down | DROP TABLE → ข้อมูลหาย (แต่ตอนนี้ยังไม่มีข้อมูล) |

**คำแนะนำ:** ก่อน apply ควรทดสอบ down แบบ transaction (apply → down → rollback) ใน dry run อีกครั้ง เพื่อยืนยัน down ทำงานได้จริง

---

## 3) Direct URL Requirements

| รายการ | สถานะ |
|---|---|
| Direct host | `db.<ref>.supabase.co:5432` (IPv6) — ทดสอบ TCP ผ่าน ✅ |
| SSL | `sslmode=require` |
| Credentials | `postgres` + password (จาก `.env`, ไม่ hardcode) |
| DDL ผ่าน pooler | ไม่แนะนำ transaction pooler (DDL/session) → ใช้ direct/session |
| ต้องมี | direct URL + backup + ช่วง traffic ต่ำ + `ON_ERROR_STOP=1` |

---

## 4) Execution Sequence (เมื่ออนุมัติ)

```text
0) Pre-check: git clean · commit draft hash บันทึก · backup/PITR ยืนยัน
1) Connect: psql "$DIRECT_URL" (sslmode=require)
2) Apply:  psql -v ON_ERROR_STOP=1 --single-transaction -f docs/sql/20261209-novels-n1-up.sql
3) Post-verify (connection ใหม่): V1 tables · V4 8 policies · V5 grants · V6 RLS
4) ยืนยัน roles/user_roles/auth.users/profiles ไม่เปลี่ยน (นับแถวก่อน/หลัง)
5) บันทึกผล (work-log + applied record)
6) (แยกขั้น) สร้าง bucket `novel-covers` + storage policies
```
> `--single-transaction` + `ON_ERROR_STOP` → atomic: สำเร็จทั้งหมด หรือไม่เกิดอะไรเลย

---

## 5) Failure Recovery

| กรณี | ผล | การจัดการ |
|---|---|---|
| SQL error ระหว่าง apply | transaction rollback อัตโนมัติ (DDL transactional) | แก้ draft · ตรวจ · apply ใหม่ |
| Connection หลุดกลางทาง | transaction rollback | reconnect · ตรวจ `to_regclass` = null |
| Lock timeout | apply ล้มเหลว (rollback) | ทำช่วง traffic ต่ำ · retry |
| Apply สำเร็จแต่พบปัญหาระบบ | ตารางว่าง/ยังไม่ใช้ | รัน down.sql (DROP) — ข้อมูลหายแต่ยังไม่มีข้อมูล |
| Policy ผิดหลัง apply | public read/write ผิด | down.sql → แก้ draft → apply ใหม่ |

---

## 6) Storage Dependencies

- **Tables ไม่พึ่ง bucket** — `cover_url` เป็น nullable, `content` image ต้องผ่าน renderer policy
- Apply tables ได้ก่อนสร้าง bucket (Reader UI ยังไม่เปิด)
- **Bucket `novel-covers` = ขั้นแยกหลัง apply** (N1.9F/TBD) — ไม่บล็อกการ apply tables
- ต้องจำ: storage policy ต้องใช้ `foldername(name)[2]` (W1)

---

## 7) Post-Apply Verification

| # | ตรวจ | คาดหวัง |
|---|---|---|
| P1 | `to_regclass` 4 ตาราง | มีจริง (persistent) |
| P2 | `pg_policies` | **8 policies** |
| P3 | grants | anon select novels/chapters · authenticated write |
| P4 | RLS | enabled ทั้ง 4 |
| P5 | `novels`/`chapters` row count | 0 (ไม่มี seed) |
| P6 | roles/user_roles/auth.users/profiles | ไม่เปลี่ยน |
| P7 | anon select (จริง นอก transaction) | 0 แถว ไม่ error |

---

## 8) PASS

- dry run ผ่านครบ (V1–V6, NT1–NT4, rollback)
- migration atomic (single transaction) + down.sql พร้อม
- tables ไม่พึ่ง storage bucket
- direct connection ใช้งานได้ (IPv6)

## 9) WARNING

- **down.sql ยังไม่เคยรันทดสอบ** → ควรทดสอบก่อน apply
- Supabase backup/PITR ยังต้องยืนยัน
- W2–W9 (non-blocking) ยังเหลือ (updated_at trigger, etc.)
- Storage bucket ยังไม่สร้าง (แยกขั้น)
- V4 expectation ต้องเป็น 8 (ไม่ใช่ 6)

## 10) BLOCKER (ก่อน apply จริง)

- 🔴 ต้องได้รับการอนุมัติ **apply** ชัดเจน (แยกจาก dry run)
- 🔴 ต้องยืนยัน backup/PITR + ช่วง traffic ต่ำ
- 🔴 ต้องบันทึก commit hash ของ draft ที่จะ apply

---

## 11) Apply Readiness Verdict

```text
READY TO APPLY — (conditional, pending explicit approval)
  Dry run                 ✅
  Migration atomicity     ✅
  Rollback (up+rollback)  ✅
  down.sql tested         ⚠️ (แนะนำทดสอบก่อน)
  Backup/PITR             ⚠️ (ต้องยืนยัน)
  Storage dependency      ✅ (ไม่บล็อก)
```

## 12) Final Recommendation
1. (แนะนำ) ทดสอบ **down.sql** ใน transaction ก่อน apply
2. ยืนยัน backup/PITR + อนุมัติ apply อย่างชัดเจน
3. Apply ด้วย `--single-transaction` + ON_ERROR_STOP
4. Post-verify P1–P7 → บันทึกผล → แยกขั้นสร้าง bucket → N1.10 Reader UI

---

*เอกสารนี้เป็น Analysis (Documentation Only) — ไม่มีการ apply SQL/DB change/commit/push/deploy*
