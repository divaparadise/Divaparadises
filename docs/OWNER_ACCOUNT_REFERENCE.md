# OWNER ACCOUNT REFERENCE — DIVAPARADISES.COM

> **สถานะ:** 📘 Reference (Documentation Only)
> **วัตถุประสงค์:** บันทึกข้อมูลอ้างอิงบัญชี Owner ที่ผ่านการตรวจสอบแล้ว
> **ห้าม:** ใช้เอกสารนี้เป็นที่เก็บ secret / token / password
> **ไม่มี:** SQL · migration · database change ในเอกสารนี้

---

## 1) Owner Account

| รายการ | ค่า |
|---|---|
| **Owner UID** | `9b7ccf7d-d8ef-4230-8164-1bf2b1fbb172` |
| **Username** | `Sonyaz_Grace` |
| **Account Name** | `Divaparadise` |
| **Email** | `divaparadises@gmail.com` |
| **Email Confirmed** | ✅ 2026-12-07T17:23:07Z |
| **Account Created** | 2026-12-07T17:22:37Z |
| **Status** | ACTIVE |

---

## 2) Active Roles

| Role code | Label | Level | is_staff |
|---|---|---|---|
| `owner` | Owner | **100** | true |
| `super_admin` | SuperAdmin | 90 | true |
| `user` | User | 10 | false |

- **Top role (ที่ dashboard ใช้อ้างอิง)** = `Owner` (level 100)
- `owner` (100) ครอบสิทธิ์ `super_admin` (90) อยู่แล้วผ่านการตรวจ `has_role_level(90)` / `current_role_level()`

---

## 3) Verification Notes

- **วันที่ตรวจสอบ:** 2026-12-08
- **วิธีตรวจสอบ:**
  - อ่าน `auth` users ด้วย service role → พบบัญชี `divaparadises@gmail.com` (confirmed)
  - อ่าน `public.profiles` → `id = 9b7ccf7d-…` · `username = Sonyaz_Grace` · `account_name = Divaparadise`
  - อ่าน `public.user_roles` (join `roles`) → `user(10)`, `owner(100)`, `super_admin(90)`
  - Query แบบเดียวกับ dashboard (`getUserRole`) → **Top label = Owner (level 100)**
- **Production project:** `otexdelnzlfzaqvjnbkt.supabase.co` (ตรงกับ `.env`) — ยืนยันจาก JS bundle ของเว็บจริง
- **Duplicate accounts:** ❌ ไม่พบ (มีเฉพาะบัญชีนี้ + `phase3-test@divaparadises.local`)

---

## 4) Historical Note

- Owner bootstrap เดิม (`docs/sql/20261203-owner-bootstrap.sql`) ผูกกับ UID เก่า
  `2ba3f244-301a-468e-b09a-e47181cd2d68` ซึ่ง **ไม่มีอยู่ใน `auth.users` แล้ว** (บัญชีถูกลบ/สร้างใหม่)
- บัญชีปัจจุบัน (`9b7ccf7d-…`) ได้รับ `owner` + `super_admin` ผ่านการมอบสิทธิ์ระดับ service-role
  (เทียบเท่า owner bootstrap — data-only, ไม่แตะ schema/RLS)
- **ตามคำสั่ง: ไม่สร้าง/ไม่ apply owner bootstrap SQL ใหม่** — เอกสารนี้เป็น reference เท่านั้น

---

## 5) Change Control

- การมอบ/ถอด role ในอนาคต ควรผ่าน `admin_set_user_role` / `admin_revoke_user_role` (Owner/Super Admin)
- ห้ามถอด `owner` คนสุดท้าย (DB บังคับด้วย `CANNOT_REVOKE_LAST_OWNER`)
- ห้ามบันทึก secret/token/password ลงเอกสารนี้

---

*เอกสารนี้เป็น Reference (Documentation Only) — ไม่มีการแก้ code/SQL/migration/commit/deploy*
