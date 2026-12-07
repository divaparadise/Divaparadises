# DIVAPARADISES.COM — CANON DECISIONS (Authoritative)

> **สถานะ:** ✅ OFFICIAL OWNER DECISION (มีผลเหนือเอกสารที่ขัดกัน)
> **เวอร์ชัน:** 1.0 · **วันที่:** 2026-12-07
> **ขอบเขต:** ตัดสินข้อขัดแย้ง C1 (เลข Phase) และ C2 (World save)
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
- ไม่ตัดสิน C3/C4/C5/C6 (คงค้างใน Master Plan Conflict Register)

---

## 6) สถานะสรุป

| Conflict | สถานะ |
|---|---|
| **C1 Phase numbering** | ✅ **RESOLVED** (3C = Inventory Actions, 3D = World Foundation) |
| **C2 World save** | ✅ **RESOLVED** (Server-Authoritative; localStorage = cache) |
| C3 Role hierarchy | ⏳ คงค้าง |
| C4 Creator criteria | ⏳ คงค้าง |
| C5 Role count | ⏳ คงค้าง |
| C6 Studio subdomain | ⏳ คงค้าง |

---

*เอกสารนี้เป็นการตัดสินใจอย่างเป็นทางการ (Documentation Only) — ไม่มีการแก้ code/SQL/migration/commit/deploy*
