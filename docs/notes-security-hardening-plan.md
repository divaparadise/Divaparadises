# Notes Security Hardening — Plan (ยังไม่ Apply)

> **สถานะ:** ⏳ เสนอเพื่ออนุมัติ (2026-12-04) — ยังไม่สร้างไฟล์ SQL · ยังไม่ apply · ไม่ commit
> **ที่มา:** ตรวจตามคำสั่งใน Phase 3A Review Round (`docs/phase3-inventory-3a-plan.md` §4.1)

---

## 1) Findings (ข้อมูลจริงจาก Supabase)

| รายการ | ค่าที่ตรวจได้ |
|---|---|
| ตาราง | `public.notes` (2 คอลัมน์: `id bigint identity`, `title text`) — 3 แถว |
| RLS | เปิด (`relrowsecurity = t`) · **ไม่ forced** |
| Policy | `public can read notes` — `SELECT` · role `anon` · `USING (true)` · **ตัวเดียว** |
| Grants (anon) | `SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER` |
| Grants (authenticated) | เหมือน anon ทุกตัว |
| Grants (service_role / postgres) | ALL |
| FK / trigger | ไม่มี |
| ใช้งานจริง | `src/app/notes/page.tsx` — **อ่านอย่างเดียว** (SELECT) |

> ต้นเหตุ: Supabase ตั้ง `alter default privileges in schema public grant all on tables to anon, authenticated` ไว้ → ตารางที่สร้างใหม่ (รวม `notes` ซึ่งสร้างด้วย SQL ตรง) ได้ ALL โดยปริยาย

---

## 2) Risk Assessment

| # | ความเสี่ยง | ระดับ | เหตุผล |
|---|---|---|---|
| N1 | anon เขียน/แก้/ลบแถวผ่าน PostgREST | **ต่ำ** | RLS เปิดและ**ไม่มี** policy สำหรับ INSERT/UPDATE/DELETE → PostgREST ถูกปฏิเสธ (ยืนยันหลักการจาก Phase 2A.1) |
| N2 | anon `TRUNCATE` | **ต่ำ–กลาง** | `TRUNCATE` **ไม่ถูกคุมด้วย RLS** · แต่ PostgREST ไม่มี endpoint สำหรับ TRUNCATE → ต้องมี DB credential (ซึ่งเป็นความลับ) |
| N3 | anon `REFERENCES` / `TRIGGER` | **ต่ำ** | ต้องมีสิทธิ์สร้างตารางอ้างอิง/trigger ซึ่ง PostgREST ไม่ทำ |
| N4 | least privilege | **ควรแก้** | สิทธิ์กว้างกว่าการใช้งานจริง (อ่านเท่านั้น) ขัดหลักที่ใช้ใน 2A.1/2B/3A |
| N5 | ตาราง demo ค้างใน production | **ต่ำ** | เป็นข้อมูลตัวอย่าง ไม่มี PII · ใช้ประกอบ `/notes` |

**สรุป:** ยังไม่มีช่องโหว่ที่ใช้โจมตีได้จริงผ่าน API สาธารณะ แต่ควรปิดช่อง least-privilege เพื่อให้มาตรฐานความปลอดภัยสอดคล้องกันทั้งโปรเจกต์

---

## 3) แผนดำเนินการ (1 migration เล็ก)

| ขั้น | รายละเอียด |
|---|---|
| H1 | `revoke all on public.notes from anon, authenticated;` |
| H2 | `grant select on public.notes to anon, authenticated;` |
| H3 | คง policy เดิม (SELECT only) — ไม่เพิ่ม policy เขียน |
| H4 | ตรวจว่า `/notes` ยังทำงาน (SELECT ยังผ่าน) |
| H5 | ตรวจว่าเขียนไม่ผ่านทั้งก่อน/หลัง (ไม่มีการเปลี่ยนแปลงพฤติกรรมที่ผู้ใช้เห็น) |

**ไม่ทำในรอบนี้:** ลบตาราง `notes`, ย้ายไป schema อื่น, เพิ่ม policy ใหม่, แตะ `service_role`

### 3.1 SQL ที่เสนอ (ยังไม่รัน — ยังไม่สร้างไฟล์)

```sql
-- docs/sql/2026120x-notes-hardening-up.sql  (ยังไม่สร้างจนกว่าจะอนุมัติ)
revoke all on public.notes from anon, authenticated;
grant select on public.notes to anon, authenticated;

-- ตรวจหลัง apply
-- select grantee, privilege_type
--   from information_schema.role_table_grants
--  where table_schema='public' and table_name='notes' order by 1,2;
-- → anon/authenticated ต้องเหลือ SELECT ตัวเดียว
```

### 3.2 Rollback (ถ้าต้องย้อนกลับ — คืนสภาพเดิม)

```sql
-- docs/sql/2026120x-notes-hardening-down.sql
grant all on public.notes to anon, authenticated;
```

> หมายเหตุ: การคืน `ALL` คือการกลับไปจุดเริ่มต้น (ไม่ใช่ค่าที่ปลอดภัย) — ใช้เฉพาะกรณีที่มีฟีเจอร์พึ่งพาสิทธิ์เขียนของ `notes` ซึ่งปัจจุบันไม่มี

---

## 4) Verification Plan

| # | การทดสอบ | เกณฑ์ผ่าน |
|---|---|---|
| HN1 | `select grantee, string_agg(privilege_type, ',') … table_name='notes'` | `anon` = `SELECT` · `authenticated` = `SELECT` |
| HN2 | REST ด้วย anon key: `GET /rest/v1/notes?select=id,title` | 200 · 3 แถว |
| HN3 | REST ด้วย anon key: `POST /rest/v1/notes` | **401/403** |
| HN4 | REST ด้วย anon key: `PATCH /rest/v1/notes?id=eq.1` | **401/403** |
| HN5 | REST ด้วย anon key: `DELETE /rest/v1/notes?id=eq.1` | **401/403** |
| HN6 | หน้า `/notes` (production/local) | 200 · แสดง 3 แถวเหมือนเดิม |
| HN7 | `pg_policies` ของ `notes` | ยังมี policy SELECT ตัวเดียว (ไม่เปลี่ยน) |

ผลก่อนแก้ (baseline ที่ควรบันทึก): HN2 = 200 / HN3–HN5 = ถูกปฏิเสธโดย RLS (`42501`) — พฤติกรรมของ API **ไม่เปลี่ยน** หลังแก้ เพราะเป็นการลดสิทธิ์ที่ไม่ได้ใช้

---

## 5) ผลกระทบ & ความเสี่ยงของการแก้

| รายการ | ผล |
|---|---|
| หน้า `/notes` | ไม่กระทบ (SELECT ยังมี) |
| `service_role` (server-side) | ไม่กระทบ (ไม่ได้ revoke) |
| ฟีเจอร์อนาคตที่อยากเขียน `notes` จาก client | จะทำไม่ได้ — ต้องออกแบบใหม่ให้เขียนผ่าน server/RPC (ซึ่งเป็นแนวทางที่ถูกต้องอยู่แล้ว) |
| เวลาดำเนินการ | < 5 วินาที · rollback ได้ทันที |

---

## 6) สถานะ & สิ่งที่ต้องรอ

- ⏳ **ยังไม่อนุมัติ** → ยังไม่สร้างไฟล์ SQL / ยังไม่ apply
- ถ้าอนุมัติ: จะทำพร้อม Phase 3A apply หรือแยกอีกรอบก็ได้ (แนะนำ: **แยก** เพื่อให้เห็นผลทดสอบชัดเจน)
- บันทึกผลลง `docs/work-log.md` แบบ append-only เมื่อดำเนินการจริง
