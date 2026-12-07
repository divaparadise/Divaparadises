# AI AGENT INITIALIZATION

## ลำดับการอ่านก่อนเริ่มงาน (ทุกครั้ง)

1. อ่าน `README.md` — **อ่านเท่านั้น ห้ามแก้** (ใช้ทบทวนแผน ไม่ทำนอกกรอบ)
2. อ่าน `PROJECT_ENVIRONMENT_RULES.md` — สภาพแวดล้อมที่อนุญาต/ห้าม
3. อ่าน `PROJECT_CANON.md` — ข้อกำหนดกลางของโปรเจกต์
4. อ่าน `AI_RULES.md` — กติกาการทำงานของ AI agent (7 ข้อ)
5. อ่าน `docs/dev-workflow.md` — ขั้นตอนทำงาน / quality gate
6. อ่าน `docs/work-log.md` — งานล่าสุดและสิ่งที่ค้าง
7. อ่าน `apps/divaparadises-web/AGENTS.md` — กติกาเฉพาะ Next.js เวอร์ชันนี้
8. ตรวจ `git status` ก่อนแก้ไฟล์ทุกครั้ง

## ก่อนลงมือ

- ทำความเข้าใจโครงสร้างโปรเจกต์ก่อน
- วิเคราะห์ก่อนเขียนโค้ด
- วางแผนก่อนแก้ไขระบบ
- ประเมินความเสี่ยงก่อนดำเนินงาน
- อธิบายผลกระทบที่อาจเกิดขึ้น
- รอการอนุมัติก่อนทำการแก้ไขขนาดใหญ่

## ระหว่างและหลังทำงาน

- `README.md` = **อ่านอย่างเดียว** — ห้ามแก้/เพิ่ม/บันทึก เว้นแต่ผู้ใช้สั่ง **"อนุมัติ"**
- `docs/work-log.md` = **อ่าน + เพิ่มบันทึกเท่านั้น (append-only)** — ห้ามแก้ไข/ลบรายการเดิม แม้เพื่อเปลี่ยนสถานะ
- ห้ามเพิ่มฟีเจอร์/ไอเดีย/กติกา ที่ไม่มีคำสั่ง
- ห้าม commit / merge / push / สร้าง release เว้นแต่ผู้ใช้สั่ง
- ทุกครั้งที่ทำงานจบ → **เพิ่มบันทึกใหม่ต่อท้าย** `docs/work-log.md` ทันที ไม่ต้องรอคำสั่ง (สถานะเริ่มต้น 🧪) และต้องอ่านไฟล์นี้ก่อนเริ่มงานทุกครั้ง
- เมื่อผู้ใช้ยืนยัน/อนุมัติ → **เพิ่มบันทึกใหม่** ว่า "✅ ยืนยันแล้ว" (ไม่แก้รายการเดิม)

## CANON AUTHORITY — ฉบับใหม่ (Decisions v1.2)

> ฉบับนี้อัปเดตจาก Canon เดิมเพื่อแก้ข้อขัดแย้ง **C1/C2** (อนุมัติ 2026-12-07)
> **Canon อย่างเป็นทางการ (re-issued):** `docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md` (supersedes V1.1)
> **มีผลเหนือ** ส่วนที่ขัดกันของ `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` และ `Database Schema (Canon).md`
> แหล่งอ้างอิงหลัก: [`docs/CANON_DECISIONS.md`](docs/CANON_DECISIONS.md)

- **ลำดับการอ่าน (เพิ่ม):** อ่าน `docs/CANON_DECISIONS.md` ต่อจาก `PROJECT_CANON.md` ทุกครั้ง
- **D-C1 — Phase Numbering (เป็นทางการ):**
  - 3A Inventory Foundation · 3B Inventory UI · **3C Inventory Actions (Use/Equip/Unequip)** · **3D World Foundation** · Phase 4 Wallet · Phase 5 Marketplace
  - *Supersedes:* Canon V1.1 §24 (ที่ระบุ 3C=World, 3D=Housing) และ "PHASE 3C.0 — WORLD FOUNDATION" ให้อ่านเป็น **3D**
  - Housing & Decoration รวมเป็นส่วนหนึ่งของ 3D World Foundation
- **D-C2 — World Save Model:** Server-Authoritative (Supabase) เป็น Source of Truth; `localStorage` = **UI cache เท่านั้น** (camera/filters/last zone/layout)
  - placement/removal ผ่าน RPC + ตรวจ ownership จาก inventory · removal คืนของเข้า inventory (no duplication) + ledger · ห้าม export/import world assets/currency
  - *Supersedes:* Canon V1.1 §18–§20 (localStorage เป็น primary save)
- **D-C3…D-C6 — Role / Creator / Studio (2026-12-08):**
  - Tier(`roles`) + Track(`creator_tracks`) · Reader = capability ของ User (ไม่ใช่ role)
  - Creator criteria: email ยืนยัน + อนุมัติด้วยมือ + (Verified Creator) อายุ ≥ 30 วัน & published ≥ 1
  - Supabase `roles` = SoT เดียว (local 11 = dev-only) · Studio V1 = same-origin `/studio`
  - ดู `docs/ROLE_AND_CREATOR_CANON_V1.md`
