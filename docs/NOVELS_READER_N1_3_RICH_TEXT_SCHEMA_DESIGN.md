# NOVELS READER V1 — N1.3 RICH TEXT SCHEMA DESIGN

> **สถานะ:** 📘 Design (Documentation Only) — ไม่แก้โค้ด/ไม่สร้างตาราง/ไม่ SQL/ไม่ commit
> **Phase:** N1.3 (ต่อจาก N1.2 decision: Rich Text JSON)
> **อ้างอิง:** `NOVELS_READER_N1_1_MIGRATION_DESIGN.md` · `NOVELS_READER_N1_2_CONTENT_FORMAT_REVIEW.md`
> **รูปแบบ:** Tiptap/ProseMirror-compatible JSON (whitelist)

---

## 1) Scope

ออกแบบ: Content JSON structure · Allowed/Forbidden Nodes · Schema Versioning · Validation · Server Rendering · SEO · Tiptap/Studio compatibility
**ไม่ทำ:** เขียนโค้ด, สร้าง table, apply SQL, commit

---

## 2) Content JSON Structure (proposal)

เก็บใน `chapters.content :: jsonb` เป็น **wrapper** ที่ self-describing:

```json
{
  "v": 1,
  "doc": {
    "type": "doc",
    "content": [
      { "type": "heading", "attrs": { "level": 1 },
        "content": [ { "type": "text", "text": "บทที่ 1" } ] },
      { "type": "paragraph",
        "content": [ { "type": "text", "marks": [{"type":"bold"}], "text": "..." } ] },
      { "type": "image",
        "attrs": { "src": "/novel-assets/abc.webp", "alt": "scene", "title": null } }
    ]
  }
}
```

- `v` = **schemaVersion** (integer) ของ wrapper
- `doc` = Tiptap JSON document (ตรงกับ ProseMirror schema)
- **ทางเลือกใน DB:** เพิ่มคอลัมน์ `content_version smallint` ใน `chapters` (แทนการฝัง `v`) — แต่ wrapper ช่วยให้ portable กว่า (แนะนำ wrapper)

---

## 3) Allowed Nodes (whitelist)

### Node types
| Type | Attrs | Children | หมายเหตุ |
|---|---|---|---|
| `doc` | — | block* | root เท่านั้น |
| `paragraph` | — | inline* | ย่อหน้าปกติ |
| `heading` | `level: 1–3` | inline* | สูงสุด 3 (SEO/TOC) |
| `blockquote` | — | block+ | คำคม/บทพูด |
| `bulletList` | — | listItem+ | |
| `orderedList` | `start?: int` | listItem+ | |
| `listItem` | — | block+ | |
| `codeBlock` | `language?: enum(txt)` | text | ไม่รันโค้ด |
| `hardBreak` | — | — | ขึ้นบรรทัด |
| `horizontalRule` | — | — | เส้นคั่น |
| `image` | `src, alt, title?` | — | ต้องผ่าน Storage/domain policy |

### Marks (inline)
`bold` · `italic` · `strike` · `code` · `link` (`href`, `target?`)

### Attribute rules (เข้ม)
- `link.href`: อนุญาตเฉพาะ `https://`, `http://`, `mailto:`, และ path ภายใน (`/...`)
- `image.src`: อนุญาตเฉพาะ path โปรเจกต์ (`/novel-assets/...`, `/novel-covers/...`) หรือ Supabase Storage ของโปรเจกต์ — **ห้าม external domain** (ตามแบบ Phase 2D)
- ห้าม attribute นอกตาราง (เช่น `onclick`, `style`, `class`)

---

## 4) Forbidden Nodes / Content

❌ **Node:** `script` · `style` · `iframe` · `object` · `embed` · `form` · `input` · `textarea` · `button` · `svg` · `video`/`audio` (ไว้ phase หลัง) · `html`/raw HTML block · custom React/MDX component ใด ๆ

❌ **Marks:** อะไรนอก whitelist

❌ **Protocol:** `javascript:` · `data:` (แนะนำห้าม `data:` ทั้งหมดใน MVP)

❌ **Attributes:** event handlers (`on*`) · `style` · `class` · `id` ที่ผู้ใช้กำหนดเอง (renderer สร้าง anchor เองจาก heading)

> หลัก: **renderer ไม่มีทางรู้จัก node นอก whitelist** → ถ้าเจอ = drop หรือ reject

---

## 5) Schema Versioning

| หลัก | รายละเอียด |
|---|---|
| `v` | integer เริ่มที่ `1` (current) เก็บใน wrapper |
| Write | server กำหนด `v = CURRENT` เสมอ แล้ว validate กับ schema ของ v นั้น |
| Read | ถ้า `v < CURRENT` → upgrade ใน memory (pipeline v1→v2→…) แล้ว render; **ไม่เขียนทับ** เว้นแต่ explicit migration |
| Newer | ถ้า `v > CURRENT` (server เก่า) → **fail safe** (ไม่ render / แจ้ง error) ไม่เดา |
| Evolution | เพิ่มแบบ additive, เก็บ upgrade functions + changelog; ห้ามลบ node เดิมทันที |

---

## 6) Validation Strategy (Write + Render)

**Two-layer defense:** validate ตอน **write** และ re-validate ตอน **render**

- ใช้ **zod** (ติดตั้งแล้วในโปรเจกต์) สร้าง recursive schema ให้ตรงกับ Tiptap doc
- **Limits ที่แนะนำ (MVP):**
  - doc ≤ 200 KB · nodes ≤ 5,000 · depth ≤ 20
  - text รวม ≤ 100,000 chars/บท · images ≤ 50 · list nesting ≤ 3
  - heading level 1–3 เท่านั้น
- **Reject** unknown node/mark · attr นอกตาราง · `href` scheme นอก `http/https/mailto/relative` · `src` external/`data:`
- Write ผิด → คืน error (ไม่บันทึกบางส่วน) · Render เจอ node แปลก → **drop** (ไม่ throw XSS)
- Editor ฝั่ง client จำกัด extension + paste rules (ตัด node แปลกออก)

---

## 7) Server Rendering Strategy

- JSON → React elements (Server Component) ด้วย `switch(node.type)` — **ไม่ใช้ `dangerouslySetInnerHTML` กับ JSON**
- Attribute sanitize ซ้ำตอน render (`href`, `src`, `alt`)
- Semantic HTML: `h1–h3`, `p`, `blockquote`, `ul/ol/li`, `pre/code`, `hr`, `<figure><img></figure>`
- **TOC** สร้างจาก headings (level 1–3) + anchor slug (สร้างโดย renderer ไม่รับ `id` จากผู้ใช้)
- รูปผ่าน `next/image` (lazy) + ต้องมี `alt`
- Optional: generate `content_html` ครั้งเดียวเพื่อ cache SEO (ไม่บังคับ; RSC render ก็พอ)

## 8) SEO Compatibility

- SSR/RSC → crawler เห็น content เต็ม (ไม่พึ่ง client-only)
- metadata (title/description) มาจาก novel/chapter
- heading semantic + TOC → structure ดี
- JSON-LD: `Book` (detail) / `Article`/`Chapter` (reader)
- sitemap เฉพาะ published · draft = noindex

## 9) Tiptap Compatibility

- Tiptap JSON = ProseMirror doc ตรงกับ schema ข้างบน
- ใช้ extension ชุดจำกัด: `StarterKit` (ปิด node ที่ไม่ต้องการ) + `Link` (custom validate) + `Image` (custom src policy)
- **ปิด paste raw HTML** และ sanitize paste (ตัด node นอก whitelist)
- เก็บเฉพาะ `doc` JSON + `v` (wrapper)

## 10) Future Creator Studio Compatibility

- WYSIWYG ใช้ JSON ชุดเดียวกัน → ไม่ต้อง migrate เมื่อทำ Studio
- ต่อยอดได้: collaboration (Yjs), comments/mentions (extension ใหม่), version history, export
- Multi-creator ปลอดภัยเพราะ renderer จำกัด node

---

## 11) PASS

- Tiptap JSON ↔ ProseMirror → มาตรฐาน ไม่ lock-in
- SSR/RSC render → SEO ครบ
- Whitelist + validate 2 ชั้น → กัน XSS ได้จริง

## 12) WARNING

- ต้องเพิ่ม/อนุมัติ dependency (Tiptap + zod schema) ก่อน implement
- ต้องเขียน renderer + TOC + paste sanitizer (งานพัฒนา ไม่ใช่ design)
- Image policy (internal storage เท่านั้น) ต้องบังคับที่ write และ render
- เอกสารยาวมาก (large doc) → ต้องมี limits + performance test
- Schema evolution ต้องมี upgrade pipeline ตั้งแต่ต้น

## 13) BLOCKER

- 🔴 ห้าม render ด้วย raw HTML/`dangerouslySetInnerHTML` จากผู้ใช้
- 🔴 ห้ามปล่อย unknown node/mark ผ่าน validation (write + render)
- 🔴 การเปลี่ยน `chapters.content text → jsonb` เป็น migration change — **ต้องอนุมัติก่อน apply** (ยังไม่ทำในรอบนี้)

---

## 14) Schema Proposal (สรุป)

```text
chapters.content :: jsonb  = { "v": 1, "doc": <ProseMirror doc> }
allowed nodes  = doc, paragraph, heading(1-3), blockquote, bulletList, orderedList,
                 listItem, codeBlock(txt), hardBreak, horizontalRule, image
allowed marks  = bold, italic, strike, code, link(http/https/mailto/relative)
forbidden      = script, style, iframe, object, embed, form, input, textarea, button,
                 svg, raw html, custom components, event attrs, javascript:, data:
```

## 15) Validation Proposal (สรุป)

```text
- zod recursive schema ตรงกับ node/mark whitelist
- limits: size 200KB · nodes 5k · depth 20 · text 100k · images 50 · list depth 3
- validate on WRITE (reject) + on RENDER (drop unknown)
- sanitize href (scheme) + src (internal storage only) + alt required
```

## 16) Renderer Proposal (สรุป)

```text
RSC: JSON -> React elements (switch by type), sanitize attrs
HTML: semantic h1-3/p/blockquote/ul/ol/pre/img + figure
TOC: จาก heading 1-3 + anchor slug (renderer สร้าง)
Images: next/image + alt + internal src
SEO: metadata + JSON-LD + sitemap(published) · optional content_html cache
```

## 17) Final Recommendation

```text
ADOPT: Rich Text JSON (Tiptap/ProseMirror) with wrapper { v, doc }
STORE: chapters.content :: jsonb  (+ optional content_version smallint)
VALIDATE: zod (write) + whitelist (render)
RENDER: server-side semantic HTML, no raw HTML / no dangerouslySetInnerHTML from user
EDITOR: Tiptap restricted extensions + paste sanitizer (future step)
```

## 18) Impact on N1.1 (design note — ยังไม่แก้ไฟล์)

- `chapters.content`: `text` → **`jsonb`**
- (ทางเลือก) เพิ่ม `content_version smallint not null default 1`
- (ทางเลือก) `content_html text` สำหรับ SEO cache
- **ยังไม่แก้ N1.1 / ไม่ apply migration ในรอบนี้**

---

*เอกสารนี้เป็น Design (Documentation Only) — ไม่มีการแก้ code/SQL/migration/commit/push/deploy*
