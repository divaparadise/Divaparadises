# CONTENT ENGINE FOUNDATION — N1.8 IMPLEMENTATION PLAN

> **สถานะ:** 📘 Planning (Analysis Only) — ไม่เขียนโค้ด/ไม่ติดตั้ง dependency/ไม่ SQL/ไม่ migration/ไม่ dry run
> **Phase:** N1.8 (Content Engine Foundation)
> **อ้างอิง:** `CONTENT_ENGINE_ARCHITECTURE_V1.md` (D-T1 Tiptap) · N1.5 spec
> **เป้าหมาย:** วางแผนสร้าง **Validator Library + Renderer Library + Fixtures + Tests + Shared Package** ก่อนเขียนโค้ดจริง

---

## 1) Scope & Non-Goals

**ในขอบเขต (N1.8 — เมื่ออนุมัติ implement):** pure library (validator/renderer) + fixtures + tests
**ไม่อยู่ในขอบเขต:** DB/tables/migrations, UI routes, Tiptap editor UI, Studio
> N1.8 ไม่ต้องใช้ DB — ทดสอบด้วย JSON fixtures

---

## 2) Folder Structure (proposal — ยังไม่สร้างไฟล์)

```text
apps/divaparadises-web/src/lib/content/
  index.ts                  # public API re-export
  version.ts                # CURRENT_VERSION + upgrade registry (ref)
  limits.ts                 # limits config (size/nodes/depth/text/images)
  types.ts                  # type contracts (ไม่ใช่ implementation)
  validate/
    normalize.ts            # trim/drop-empty/resolve scheme
    node.ts                 # node validators (per type)
    mark.ts                 # mark validators
    errors.ts               # error codes/catalog
    validate.ts             # orchestrator (write: reject)
  upgrade/
    v1.ts                   # v1 baseline (no-op)
    registry.ts             # v->v+1 chain
  render/
    rich-text.tsx           # RSC entry (map doc -> elements)
    nodes.tsx               # node -> element map
    marks.tsx               # mark -> wrapper map
    toc.ts                  # heading/TOC extraction + slug
    sanitize.ts             # attr sanitize (href/src)
  fixtures/
    valid/*.json
    invalid/*.json          # unknown node/mark, bad link, external img, oversize
  __tests__/
    validate.test.ts
    render.test.ts
    upgrade.test.ts
    security.test.ts
```

> ชื่อไฟล์เป็น **แผน** — N1.8 ยังไม่เขียนโค้ดในรอบนี้

---

## 3) Shared Content Engine Package (decision)

| ตัวเลือก | ข้อดี | ข้อเสีย | แนะนำ |
|---|---|---|---|
| **A. app-internal** `src/lib/content` | เร็ว ไม่เพิ่ม workspace | reuse ข้ามแอปยาก | ✅ **เริ่มที่นี่** |
| B. `packages/content-engine` (Turborepo) | reuse ข้ามแอป/Studio | overhead, premature | ทำเมื่อมี consumer ที่ 2 |

**หลัก:** core เป็น **pure TS** (ไม่ผูก React) + `render/` เป็น React subpath → ย้ายเป็น package ได้ภายหลังโดยไม่ต้องเขียนใหม่

---

## 4) Validator Library — Implementation Plan

### 4.1 API surface (contract ไม่ใช่โค้ด)
- `validateContent(doc,{version})` → `{ ok, errors[] }` (write: reject)
- `normalizeContent(doc)` → doc ที่ normalize
- `assertSafe(doc)` → drop unknown (render path)
- `upgradeToCurrent(doc, version)` → `{ doc, version }`

### 4.2 Responsibilities
- discriminated union บน `type` (zod)
- limits (size/nodes/depth/text/images/list-depth)
- link/image policy
- error catalog (INVALID_NODE/MARK/ATTR/LINK/IMAGE/LIMIT)
- ไม่มี side-effect/I/O → unit-testable

### 4.3 Dependencies
- `zod` (มีแล้ว) เท่านั้น · **ไม่พึ่ง Tiptap**

---

## 5) Renderer Library — Implementation Plan

### 5.1 API surface
- `<RichText doc version />` (RSC) → React elements
- `buildToc(doc)` → `{ id, text, level }[]`
- `sanitizeHref/sanitizeSrc` (util)

### 5.2 Responsibilities
- node → semantic element (whitelist switch)
- mark → wrapper (deterministic order)
- image → `next/image` + alt
- TOC + anchor slug
- **ไม่มี** `dangerouslySetInnerHTML`

### 5.3 Dependencies
- `react` / `react-dom` (มี) · `next/image` (มี) · **ไม่ต้องใช้ Tiptap**

---

## 6) Fixtures (ก่อนเขียน logic)

| กลุ่ม | ตัวอย่าง |
|---|---|
| valid | doc ปกติ, heading 1-3, lists, image internal, link http/relative |
| invalid | unknown node, unknown mark, heading 4, `javascript:` link, external img, `on*` attr, เกิน limits |
| upgrade | doc version เก่า (v0→v1) ทดสอบ chain |
| edge | text ว่าง, list ซ้อนลึก, doc ใหญ่สุดที่อนุญาต |

---

## 7) Tests — Implementation Plan

| ระดับ | ทดสอบ |
|---|---|
| Unit (validator) | valid/invalid fixtures · limits boundary · error codes |
| Unit (upgrade) | v<current → upgrade; v>current → fail safe |
| Renderer | node/mark mapping · mark order · TOC · image alt · **HTML snapshot** |
| Security | XSS payloads (unknown node, `javascript:`, `data:`, `on*`) → rejected/dropped |
| Performance | doc 5k nodes ภายใต้ budget |

### 7.1 Test Runner (โปรเจกต์ยังไม่มี runner)
| ตัวเลือก | หมายเหตุ | แนะนำ |
|---|---|---|
| `node --test` + `tsx` | ไม่เพิ่ม dependency (มี tsx) | ✅ **แนะนำ core** |
| Vitest | UX ดีกว่า แต่เพิ่ม dependency | พิจารณาภายหลัง |

> Renderer test ใช้ `react-dom/server` (`renderToStaticMarkup`) + mock `next/image` ได้โดยไม่เพิ่ม framework

---

## 8) Deliverables & Acceptance Criteria (N1.8 เมื่ออนุมัติ)

- validator + renderer ทำงานกับ fixtures ครบ
- security fixtures ถูก reject/drop ทั้งหมด
- TOC + image alt + mark order ถูกต้อง
- tests ผ่าน (node:test) · type-check/lint ผ่าน
- **ยังไม่มี DB/UI**

---

## 9) PASS

- แผน library/fixtures/tests/package ครบ ไม่ผูก DB
- core pure TS → testable + ย้ายเป็น package ได้
- ไม่ต้องใช้ Tiptap ใน validator/renderer

## 10) WARNING

- โปรเจกต์ยังไม่มี test runner → ต้องตัดสิน (node:test แนะนำ)
- Renderer test ต้อง mock `next/image` + รัน JSX ผ่าน `react-dom/server`
- fixtures ต้องดูแลต่อเนื่องเมื่อเพิ่ม schema version
- การแยก shared package ภายหลังต้องคง API เดิม

## 11) BLOCKER

- 🔴 รอบนี้ planning — **ห้ามเขียนโค้ด/ติดตั้ง dependency**
- 🔴 ต้องอนุมัติแนวทาง test runner ก่อน implement
- 🔴 ต้อง freeze schema v1 (N1.3/N1.5) ก่อนเขียน validator

---

## 12) N1.8 Recommendation

```text
STRUCTURE : app-internal src/lib/content (pure core + react render subpath)
VALIDATOR : zod whitelist + limits + normalize + error catalog (no Tiptap)
RENDERER  : RSC map (no dangerouslySetInnerHTML, next/image, TOC)
FIXTURES  : valid/invalid/upgrade/edge
TESTS     : node --test (tsx) — no new dependency; security + snapshot + perf
SCOPE     : no DB/UI · planning now, implement เมื่ออนุมัติ
```

---

*เอกสารนี้เป็น Planning (Analysis Only) — ไม่มีการเขียนโค้ด/ติดตั้ง dependency/SQL/migration/dry run/commit*
