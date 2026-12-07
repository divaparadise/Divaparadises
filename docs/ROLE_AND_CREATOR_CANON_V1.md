# DIVAPARADISES.COM — ROLE & CREATOR CANON V1

> **สถานะ:** ✅ OFFICIAL CANON (Role/Creator/Studio)
> **เวอร์ชัน:** 1.0 · **วันที่:** 2026-12-08
> **อ้างอิงการตัดสิน:** `docs/CANON_DECISIONS.md` D-C3 (Role), D-C4 (Creator criteria), D-C5 (Role count), D-C6 (Studio)
> **ขอบเขต:** Role Architecture · Creator Tracks · Creator Criteria · Studio · Source of Truth
> **Documentation Only** — ไม่มี code/SQL/migration ในเอกสารนี้

---

## 1) Tier Model (authoritative · D-C3)

Role เก็บในตาราง `roles` + `user_roles` (ของเดิม) — `level` เป็น UNIQUE

| Tier | Level | คำอธิบาย | สถานะ |
|---|---|---|---|
| Guest | 0 | ไม่มีแถว `user_roles` | มี (เชิงแนวคิด) |
| User | 10 | default จาก trigger เมื่อสร้าง profile | ✅ มี |
| Verified Creator | 40 | มี creator track `approved` (ดู §4) | ⏳ ยังไม่ seed |
| Moderator | 80 | จัดการรายงาน/เนื้อหา (อนาคต) | ⏳ ยังไม่สร้าง |
| Super Admin | 90 | ผู้ดูแลระบบ | ✅ มี |
| Owner | 100 | เจ้าของแพลตฟอร์ม | ✅ มี |

> **ห้าม** เพิ่ม role ที่ไม่ใช่ "tier" (เช่น Writer/Artist) ลงตาราง `roles` — ให้ใช้ `creator_tracks` (§2)

---

## 2) Creator Tracks (D-C3)

ตาราง `creator_tracks` (proposal — ยังไม่สร้าง): 1 ผู้ใช้มีได้หลาย track

| คอลัมน์ | ค่า |
|---|---|
| `user_id` | uuid → auth.users |
| `track` | `writer` · `musician` · `artist` · `tarot_reader` · `developer` |
| `status` | `none` · `pending` · `approved` · `rejected` · `revoked` |
| `approved_by` / `approved_at` / `note` | audit |

**Lifecycle:** `none → pending → approved → (revoked)`
- `Writer Pending` (ในคำขอ) = track `status = pending` (`ไม่ใช่ tier`)

---

## 3) Permission Matrix

| ความสามารถ | Guest | User | Verified Creator | Moderator | Super Admin | Owner |
|---|---|---|---|---|---|---|
| อ่านเนื้อหาสาธารณะ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Like/Comment/Bookmark | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Post/Feed | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| เผยแพร่เนื้อหา (ตาม track) | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ |
| ยื่นสมัคร Creator | ❌ | ✅ | ❌ | ✅ | ✅ | ✅ |
| Creator Studio (/studio) | ❌ | ❌ | ✅ | ❌ | ✅ | ✅ |
| Report เนื้อหา | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Moderation queue | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| อนุมัติ Creator | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| มอบ/ถอด role | ❌ | ❌ | ❌ | ❌ | ✅ (ต่ำกว่าตน) | ✅ |

> การบังคับสิทธิ์จริงต้องอยู่ที่ **DB (RLS + RPC)** ไม่ใช่ UI

---

## 4) Creator Criteria v1 (D-C4)

| ขั้น | เกณฑ์ |
|---|---|
| ยื่นสมัคร track | อีเมลยืนยันแล้ว |
| track `approved` | Owner/Super Admin อนุมัติด้วยมือ |
| Tier `Verified Creator` (40) | track approved + อายุบัญชี ≥ 30 วัน + ผลงาน published ≥ 1 (staff override ได้ช่วง pilot) |
| Creator Pro / Partner | reputation label อนาคต (ยังไม่กำหนดตัวเลข; เก็บใน site_rules) |
| Monetization | บล็อกจนมี Wallet (Phase 4) |

---

## 5) Source of Truth (D-C5)

- **Supabase `roles` + `user_roles`** = authoritative เพียงระบบเดียว
- Local Prisma `role_definitions` (11 ระดับ) = **dev-only** ไม่ใช้ตัดสินสิทธิ์ runtime (deprecated สำหรับ authz)
- ห้ามสร้างระบบ role ใหม่ — ใช้ของเดิม

---

## 6) Creator Studio Location (D-C6)

- **V1:** same-origin route `/studio` (หรือ `/dashboard/studio`) ใช้ session cookie เดียวกับ `divaparadises.com`
- **Subdomain** `studio.divaparadises.com` = **deferred (future)** ต้องมี cookie-domain strategy + security review
- เหตุผล: `@supabase/ssr` cookie ข้าม subdomain เสี่ยง session bug

---

## 7) Database (proposal — ยังไม่สร้าง)

```text
roles              (มีอยู่)  code, label, level UNIQUE, is_staff
user_roles         (มีอยู่)  user_id, role_id, granted_by, granted_at
creator_tracks     (ใหม่)    user_id, track, status, approved_by, approved_at, note
```

> `creator_tracks` + การ seed tier `Verified Creator` ต้องผ่าน Analysis → Approval → Migration ตาม `MASTER RULE.md` — **ไม่มี DDL ในรอบนี้**

---

## 8) Mapping คำจาก Community Canon

| คำใน Community Canon | ความหมายในระบบจริง |
|---|---|
| Reader | capability ของ `User` (ไม่ใช่ role) |
| Creator | User ที่มี track `approved` (ยัง tier User/Verified Creator) |
| Creator Pro / Verified Creator Pro / Partner Creator | reputation label ภายใน Verified Creator (future) |
| Writer Pending | track `status = pending` |

---

## 9) สถานะ

| รายการ | สถานะ |
|---|---|
| Tier model | ✅ ตัดสิน (D-C3) |
| Creator Tracks | ✅ ตัดสิน (D-C3) — ตารางยังไม่สร้าง |
| Creator Criteria | ✅ ตัดสิน (D-C4) |
| Role SoT | ✅ ตัดสิน (D-C5) |
| Studio location | ✅ ตัดสิน (D-C6) |
| Implementation (DDL) | ⏳ รออนุมัติ migration |

---

*เอกสารนี้เป็น Canon (Documentation Only) — ไม่มีการแก้ code/SQL/migration/commit/deploy*
