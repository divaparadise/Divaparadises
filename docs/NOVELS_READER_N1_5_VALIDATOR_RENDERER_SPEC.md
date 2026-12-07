# NOVELS READER V1 — N1.5 VALIDATOR + RENDERER SPECIFICATION

> **สถานะ:** 📘 Specification (Documentation Only) — ไม่เขียนโค้ด/ไม่สร้าง migration/ไม่ SQL/ไม่ commit
> **Phase:** N1.5 (ก่อนร่าง migration)
> **Target ที่ lock แล้ว:** `content jsonb` (ProseMirror doc) · `content_version` · whitelist schema
> **อ้างอิง:** N1.2 (format) · N1.3 (schema) · N1.4 (migration revision)

---

## 1) Pipeline (ภาพรวม)

```text
Editor (Tiptap)  →  [WRITE validate]  →  content jsonb + content_version
                                             │
Reader (RSC)     ←  [RENDER validate] ←──────┘  → semantic HTML
```

- Validate **2 จุด**: ตอนบันทึก (reject) และตอน render (drop unknown)
- เก็บเฉพาะ `doc` (ไม่มี wrapper) + version เป็นคอลัมน์

---

## 2) Allowed Nodes (whitelist – immutable contract)

| Node | Attrs | Children |
|---|---|---|
| `doc` | — | block* |
| `paragraph` | — | inline* |
| `heading` | `level ∈ {1,2,3}` | inline* |
| `blockquote` | — | block+ |
| `bulletList` | — | listItem+ |
| `orderedList` | `start?: int ≥1` | listItem+ |
| `listItem` | — | block+ |
| `codeBlock` | `language? ∈ {txt}` | text |
| `hardBreak` | — | — |
| `horizontalRule` | — | — |
| `image` | `src, alt, title?` | — |

## 3) Allowed Marks

`bold` · `italic` · `strike` · `code` · `link` (`href`, `target?`)

**Attribute policy**
- `link.href`: `http(s)://`, `mailto:`, หรือ `/relative` เท่านั้น
- `image.src`: internal storage (`/novel-covers/`, `/novel-assets/`, หรือ Supabase Storage ของโปรเจกต์) — ห้าม external/`data:`
- ห้าม attribute นอกตาราง (เช่น `on*`, `style`, `class`, `id`)

---

## 4) Validation Specification (Zod contract)

### 4.1 รูปทรง
- Zod **discriminated union** บน `type`
- Root: `{ type:"doc", content: Node[] }`
- Node อื่น: `{ type, attrs?, content?, marks?, text? }`
- `text` ต้องไม่ว่างหลัง trim (drop text ว่าง)

### 4.2 Limits (MVP)
| Limit | ค่า |
|---|---|
| doc size | ≤ 200 KB |
| nodes รวม | ≤ 5,000 |
| depth | ≤ 20 |
| text รวม | ≤ 100,000 chars |
| images | ≤ 50 |
| list nesting | ≤ 3 |

### 4.3 Error contract
```text
{ ok:false, errors:[{ path:"content[3].attrs.level", code:"INVALID_HEADING_LEVEL" }] }
```
- **Write:** ถ้า error → reject 400, **ไม่บันทึกบางส่วน**
- **Read/Render:** ถ้า error → drop node ที่ผิด (ไม่ throw XSS)

### 4.4 Normalization (ก่อน validate)
- trim text · drop empty text nodes · clamp/deny heading >3 · resolve link scheme · enforce `alt` (image ไม่มี alt → ใช้ค่าว่าง + flag)

### 4.5 Trust boundary
- Validate **ฝั่ง server เท่านั้น** (route handler/RPC) — client validation เป็น UX เสริม ไม่ใช่ security

---

## 5) Paste Sanitization Specification

- **ปิด raw HTML paste** ใน editor (allowHtml=false)
- Paste HTML → แปลงเป็น allowed nodes เท่านั้น (mapping table)
- Strip: `script`, `style`, `iframe`, `object`, `embed`, `form`, `input`, `svg`, event attrs, `style`/`class`
- Links: ตรวจ scheme; external image → drop (หรือแปลงเป็น placeholder)
- ถ้า paste เกิน limits → truncate/reject พร้อมแจ้งผู้ใช้
- **หลัง paste ต้อง re-validate ฝั่ง server ก่อนบันทึก**

---

## 6) Unknown Node / Mark Handling

| กรณี | Write | Render |
|---|---|---|
| unknown node type | ❌ reject (INVALID_NODE) | drop node + log (ไม่ throw) |
| unknown mark | ❌ reject (INVALID_MARK) | drop mark, เก็บ text |
| attr นอก policy | ❌ reject | strip attr |
| root ไม่ใช่ `doc` | ❌ reject | render fallback "เนื้อหาไม่พร้อมแสดง" |
| เกิน limits | ❌ reject | truncate ตาม policy + log |

> หลัก: **fail closed ตอนเขียน, fail safe ตอนแสดง** — ไม่มีทาง render raw content

---

## 7) Version Upgrade Strategy

```text
CURRENT_VERSION = 1

WRITE : content_version = CURRENT_VERSION ; validate ตาม v ปัจจุบัน
READ  : v = content_version
        if v < CURRENT → upgrade chain (pure fn) v→v+1 … → render (ไม่เขียนทับ DB)
        if v == CURRENT → render ตรง
        if v > CURRENT → fail safe (แจ้ง "ต้องอัปเดตระบบ") ไม่เดา
```

- Upgrade = ฟังก์ชันบริสุทธิ์ (pure) ต่อ version + test ต่อขั้น
- **ห้ามลบ node เดิมทันที** — deprecate ก่อน 1 รอบ
- ถ้าต้องเขียน DB ใหม่ (backfill) = migration แยก (อนุมัติภายหลัง)

---

## 8) Renderer Specification (RSC)

**โครงสร้าง:** Server Component `RichText` รับ `{ doc, version }`
- `map(node.type)` → React element (whitelist switch)
- Marks → wrapper ตามลำดับคงที่ (deterministic): `link → code → bold → italic → strike`
- **ไม่มี** `dangerouslySetInnerHTML` จาก JSON
- Attribute sanitize ซ้ำตอน render
- Keys: unique ต่อตำแหน่ง (index path)
- ผิดพลาด node → drop (ไม่พังทั้งหน้า)

**TOC:** สแกน `heading` level 1–3 → สร้างรายการ + anchor slug (renderer สร้าง, ไม่รับ `id` จากผู้ใช้)

**Performance:** stream/partial render ได้; เอกสารใหญ่ → พิจารณา cache `content_html`

---

## 9) SEO Rendering

- SSR/RSC → crawler เห็นเนื้อหาเต็ม (ไม่พึ่ง client)
- Semantic: `h1–h3`, `p`, `blockquote`, `ul/ol/li`, `pre>code`, `hr`, `figure>img`
- metadata (title/description) จาก novel/chapter
- JSON-LD: `Book` (detail) / `Article`/`Chapter` (reader)
- sitemap เฉพาะ published · draft = `noindex`
- `content_html` cache (optional): generate ตอน save, invalidate เมื่อ `content_version`/`updated_at` เปลี่ยน — **MVP ไม่ใช้**

## 10) Image Rendering

- `next/image` (lazy) + `alt` บังคับ (ไม่มี → `alt=""`)
- internal src เท่านั้น (storage policy) — external/data ปฏิเสธ
- ระบุ width/height หรือ aspect ratio (กัน CLS) · placeholder blur ได้
- จำกัดจำนวน/ขนาดตาม §4.2

## 11) Accessibility

- heading ลำดับถูกต้อง (ไม่ข้ามระดับในเนื้อหาเดี่ยว)
- `alt` ครบ · ลิงก์มีข้อความสื่อความหมาย
- code block อ่านได้ด้วย screen reader
- TOC เป็นลิสต์ลิงก์ที่ keyboard เข้าถึงได้
- ไม่สื่อความหมายด้วยสีอย่างเดียว · contrast ผ่าน prose tokens

## 12) Future Creator Studio Compatibility

- JSON ชุดเดียว → Studio ใช้ต่อได้ทันที (WYSIWYG)
- ต่อยอด: collaboration (Yjs), comments/mentions (extension ใหม่ — ต้องเพิ่ม whitelist + version bump), version history, export
- สิทธิ์แก้ไขผ่าน RLS (author/staff) — ไม่ไว้ใจ client

---

## 13) PASS

- สเปกครบ: validate 2 จุด + whitelist + versioning + renderer + SEO + a11y
- สอดคล้อง `content jsonb` (doc-only) + `content_version`
- ไม่มีจุดที่ต้อง render raw HTML

## 14) WARNING

- ต้อง implement **ทั้ง** validator (server) และ renderer whitelist — ขาดอย่างใดอย่างหนึ่ง = เสี่ยง
- Paste sanitizer มี edge case สูง (HTML แปลก) → ต้องมี test ชุดใหญ่
- เอกสารใหญ่ → performance/caching ต้องวัดจริง
- `content_html` cache เสี่ยง stale → แนะนำไม่ใช้ MVP
- ต้องอนุมัติ dependency Tiptap ก่อน (zod มีแล้ว)

## 15) BLOCKER

- 🔴 ห้าม persist ก่อนผ่าน server validation
- 🔴 ห้าม render ด้วย raw HTML/`dangerouslySetInnerHTML`
- 🔴 ต้องมี version-upgrade path ก่อน bump schema ครั้งแรก
- 🔴 Content E2E ต้องรอ validator + renderer จริง (ไม่ใช่แค่สเปก)

---

## 16) Final Recommendation

```text
VALIDATION : zod whitelist (server) + limits + normalization + two-layer (write reject / render drop)
RENDER     : RSC whitelist mapping → semantic HTML · TOC · next/image · a11y
VERSION    : content_version int · upgrade chain · fail-safe on newer
DEPENDENCY : zod (มี) · Tiptap (ต้องอนุมัติ)
SCOPE NOW  : specification only — no code/migration
NEXT       : (1) อนุมัติสเปกนี้ → (2) อนุมัติ Tiptap → (3) implement validator+renderer → (4) migration draft + dry run
```

---

*เอกสารนี้เป็น Specification (Documentation Only) — ไม่มีการเขียนโค้ด/สร้าง migration/apply SQL/commit/push/deploy*
