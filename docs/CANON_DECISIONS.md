# DIVAPARADISES.COM — CANON DECISIONS (Authoritative)

> **สถานะ:** ✅ OFFICIAL OWNER DECISION (มีผลเหนือเอกสารที่ขัดกัน)
> **เวอร์ชัน:** 1.1 · **วันที่:** 2026-12-08
> **ขอบเขต:** ตัดสินข้อขัดแย้ง C1 (Phase) · C2 (World save) · C3 (Role) · C4 (Creator criteria) · C5 (Role count) · C6 (Studio) · T1 (Content Engine Editor)
> **กฎการใช้:** เอกสารนี้ **overrides** ส่วนที่ขัดกันของเอกสารอื่น จนกว่าจะมีการออก Canon ฉบับใหม่ที่แก้ตามรายการใน §4
> **Documentation Only** — ไม่มีการแก้ code/SQL/migration/commit/deploy ในเอกสารนี้

---

## 1) Decision C1 — Official Phase Numbering

**ตัดสิน:** ใช้เลข Phase ตามสายงานจริง (operational) ดังนี้

| Phase | ชื่อ | สถานะ |
|---|---|---|
| 2A/2B/2C/2D | Profiles / Roles / Dashboard / Storage | ✅ เสร็จ |
| **3A** | Inventory Foundation | ✅ เสร็จ |
| **3B** | Inventory UI | ✅ เสร็จ |
| **3C** | **Inventory Actions** (Use / Equip / Unequip) | ⏳ ถัดไป |
| **3D** | **World Foundation** (zones · plots · properties · buildings · furniture placement) | ⏳ หลัง 3C |
| Phase 4 | Wallet Foundation | ⏳ |
| Phase 5 | Marketplace & Trading | ⏳ |

**เหตุผล**
- `PHASE_3C_ACTIONS_PLAN.md` + `PHASE_3C_1_ARCHITECTURE_REVIEW.md` (2026-12-04) และ `docs/work-log.md` ใช้ 3C = Inventory Actions อยู่แล้ว
- `WORLD_STORAGE_STRATEGY.md` ระบุ "Related Phase: **3D World Foundation**" อยู่แล้ว
- Housing & Decoration เดิม (ที่ Canon เรียกว่า 3D) ถูกรวมเป็น **ส่วนหนึ่งของ 3D World Foundation** (furniture placement ใช้ `player_buildings`/`world_objects`)

**เอกสารที่ถูก supersede (ห้ามอ้างเลขเดิมอีก)**
- `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` §24 Roadmap — ที่ระบุ 3C = World Foundation, 3D = Housing & Decoration
- `Database Schema (Canon).md` §0 — ที่ใช้หัวข้อ "PHASE 3C.0 — WORLD FOUNDATION" → ตีความว่าเป็น **Phase 3D** ในเลขใหม่

---

## 2) Decision C2 — World Save Model

**ตัดสิน:** ใช้ **Server-Authoritative** (Supabase) เป็นแหล่งความจริงเดียวของ World

| ชั้น | เก็บอะไร | Authority |
|---|---|---|
| **Supabase (SoT)** | `world_zones` · `world_plots` · `player_properties` · `player_buildings` · `world_objects` | ✅ ตัวจริง |
| **localStorage (cache เท่านั้น)** | camera, filters, last selected zone, UI layout | ❌ ห้ามเป็นตัวตัดสิน ownership/placement |

**กฎบังคับ**
1. Placement/Removal ต้องผ่าน RPC + ตรวจ **ownership จาก inventory** ทุกครั้ง
2. Removal ต้อง **คืนของเข้า inventory** (no duplication) + เขียน ledger
3. **ห้าม** export/import world assets หรือ currency (อนุญาตเฉพาะ UI preferences)
4. Offline = read-only view เท่านั้น (ถ้าทำในอนาคต) — ไม่มี offline mutation
5. ทั้งหมดบังคับด้วย RLS + RPC ฝั่ง server ไม่ไว้ใจ client

**เหตุผล**
- ตรงกับ `WORLD_STORAGE_STRATEGY.md` (มี "Canon Override" ระบุให้ strategy มีผลเหนือเมื่อขัดกัน)
- ป้องกันการโกง state, การหายข้ามอุปกรณ์, และการขัดกับ inventory ledger
- Canon V1.1 §25 Rule 3 ("furniture ต้องมีใน inventory ก่อนวาง") บังคับได้จริงเฉพาะเมื่อ server เป็นผู้ตรวจ

**เอกสารที่ถูก supersede**
- `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md` §18–§20 (Save System / Save Protection / Import-Export ที่ยึด `localStorage["diva-world"]` เป็น primary) → เปลี่ยนสถานะ localStorage เป็น **cache only**

---

## 3) ผลกระทบต่อ Roadmap

- ลำดับงาน: **3C (Inventory Actions) → 3D (World Foundation)** ตามที่ตัดสินใน C1
- ก่อนเริ่ม 3D ต้อง **apply A8** (equip ledger) เพื่อให้ ledger ครบ (ต่อเนื่องจาก 3C)
- 3D ต้องสร้าง world tables พร้อม RLS + RPC ตาม Server-Authoritative เท่านั้น

---

## 2B) Decisions C3–C6 (2026-12-08)

### D-C3 — Role Hierarchy (Tier + Track)

**ตัดสิน:** แยก 2 มิติ
- **Tier** → ตาราง `roles` (ของจริง บังคับลำดับชั้น)
- **Track** → ตารางใหม่ `creator_tracks` (1 ผู้ใช้มีหลาย track)

**Tier Ladder (authoritative)**

| Tier | Level | หมายเหตุ |
|---|---|---|
| Guest | 0 | ไม่มีแถว `user_roles` |
| User | 10 | default (trigger) |
| Verified Creator | 40 | มี track `approved` (ดู D-C4) |
| Moderator | 80 | อนาคต (ยังไม่สร้างในรอบนี้) |
| Super Admin | 90 | มีแล้ว |
| Owner | 100 | มีแล้ว |

**Creator Tracks** (`creator_tracks`): `track ∈ (writer, musician, artist, tarot_reader, developer)` · `status ∈ (none, pending, approved, rejected, revoked)`

**การ map คำจาก Community Canon:**
- `Reader` = **ไม่ใช่ role** แต่เป็น capability ของ `User`
- `Writer Pending` = track `status = pending` (ไม่ใช่ tier)
- `Creator / Creator Pro / Verified Creator Pro / Partner Creator` = **reputation label ภายใน Verified Creator** (ไม่ใช่ tier ใน DB) — จะคำนวณจากผลงาน+สถานะภายหลัง

**เหตุผล:** `roles.level` เป็น UNIQUE → ถ้าเอา track ไปเป็น role จะรองรับได้เพียง track เดียวต่อผู้ใช้

---

### D-C4 — Creator Criteria (v1)

| ขั้น | เกณฑ์ v1 |
|---|---|
| ยื่นสมัคร track | อีเมลยืนยันแล้ว (`email_confirmed_at`) |
| Track `approved` | Owner/Super Admin อนุมัติด้วยมือ |
| Tier `Verified Creator` (40) | track approved + อายุบัญชี ≥ 30 วัน + มีผลงาน published ≥ 1 (staff override ได้ช่วง pilot) |
| Creator Pro / Partner | reputation label (อนาคต) — ยังไม่กำหนดตัวเลข, จะเก็บใน site_rules |
| Monetization | แยกต่างหาก — บล็อกจนมี Wallet (Phase 4) |

---

### D-C5 — Role Count / Source of Truth

**ตัดสิน:** **Supabase `roles` (6 tiers ตาม D-C3) = authoritative เพียงระบบเดียว**
- Local Prisma `role_definitions` (11 ระดับ) = **dev-only** ไม่ถูกใช้ตัดสินสิทธิ์ runtime — ถือว่า deprecated สำหรับ authz
- README ที่ระบุ "11 ระดับ" หมายถึง local dev DB — จะแก้เมื่อได้รับอนุมัติแก้ README (READ me = read-only ตอนนี้)
- **ห้ามสร้างระบบ role ใหม่** — ใช้ `roles` + `user_roles` เดิม

---

### D-C6 — Creator Studio Location

**ตัดสิน:** V1 ใช้ **same-origin route `/studio`** (หรือ `/dashboard/studio`) ใช้ session cookie เดียวกับ `divaparadises.com`
- Subdomain `studio.divaparadises.com` = **deferred (future)** ต้องมี cookie-domain strategy + security review ก่อน
- เหตุผล: `@supabase/ssr` cookie ข้าม subdomain มีความซับซ้อน/เสี่ยง session bug

> **หมายเหตุ:** การตัดสิน C3–C6 ไม่มี DDL ในรอบนี้ — `creator_tracks`, achievements, site_rules ยังเป็น **proposal** รอ migration ที่อนุมัติ

---

## 2C) Decision T1 — Content Engine Editor (2026-12-08)

**อนุมัติ:** **Tiptap = official Rich Text Editor** ของ Content Engine (Novels · Articles · Tarot · Dev Logs · Community · Studio)

- Representation: **ProseMirror JSON** (whitelist) · เก็บ `content jsonb` + `content_version`
- Editor: client-only · extensions จำกัด (ดู `CONTENT_ENGINE_ARCHITECTURE_V1.md`)
- Renderer: server-side จาก JSON (`ไม่ใช้ Tiptap บน server`) · ห้าม raw HTML/MDX
- Forbidden: `Html`/`Iframe`/`Youtube`/`Embed` · raw HTML · custom code execution
- Engine: shared library (validator + renderer + versioning) · per-domain tables

---

## 4) Canon Amendment Checklist (✅ ดำเนินการแล้ว → Canon **V1.2** · 2026-12-07)

> ดำเนินการโดยสร้าง Canon ฉบับใหม่ `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md` (copy V1.1 + แก้เฉพาะส่วนที่กระทบ) — V1.1 ถูก mark SUPERSEDED

- [x] `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md` §24: Roadmap = 3A Inventory Foundation / 3B Inventory UI / **3C Inventory Actions** / **3D World Foundation** / 4 Wallet / 5 Marketplace
- [x] `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md` §18–§20: เปลี่ยน localStorage primary → **Server (Supabase) เป็น SoT; localStorage = UI cache**
- [ ] `Database Schema (Canon).md` §0: เปลี่ยนหัวข้อ "PHASE 3C.0 — WORLD FOUNDATION" → "PHASE 3D — WORLD FOUNDATION" (ยังไม่ทำ — รออนุมัติ; เป็นเอกสาร analysis เก่า)
- [x] `WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_2.md` §28: อ้างอิง `WORLD_STORAGE_STRATEGY.md` + `CANON_DECISIONS.md` ว่ามีผลเหนือ

---

## 5) Non-Goals (รอบนี้)

- ไม่แก้ Canon เดิม (ทำเฉพาะเมื่อมีคำสั่ง re-issue)
- ไม่แตะ code/SQL/migration
- C3–C6 ถูกตัดสินแล้วใน §2B (D-C3…D-C6) — ไม่มี DDL ในรอบนี้

---

## 6) สถานะสรุป

| Conflict | สถานะ |
|---|---|
| **C1 Phase numbering** | ✅ **RESOLVED** (3C = Inventory Actions, 3D = World Foundation) |
| **C2 World save** | ✅ **RESOLVED** (Server-Authoritative; localStorage = cache) |
| **C3 Role hierarchy** | ✅ **RESOLVED** (Tier + Track; D-C3) |
| **C4 Creator criteria** | ✅ **RESOLVED** (email + manual approval + 30 วัน/≥1 published; D-C4) |
| **C5 Role count** | ✅ **RESOLVED** (Supabase roles = SoT; local 11 = dev-only; D-C5) |
| **C6 Studio subdomain** | ✅ **RESOLVED** (same-origin `/studio` V1; subdomain deferred; D-C6) |
| **T1 Content Engine editor** | ✅ **RESOLVED** (Tiptap / ProseMirror JSON; D-T1) |

---

*เอกสารนี้เป็นการตัดสินใจอย่างเป็นทางการ (Documentation Only) — ไม่มีการแก้ code/SQL/migration/commit/deploy*
