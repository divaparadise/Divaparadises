# NOVELS READER V1 — N1.2 CONTENT FORMAT REVIEW

> **สถานะ:** 📘 Review (Documentation Only) — ไม่แก้โค้ด/ไม่ SQL/ไม่ migration/ไม่ commit
> **Phase:** N1.2 Novel Content Architecture Review
> **หัวข้อ:** เปรียบเทียบ Markdown · MDX · Rich Text · HTML และเลือก **1 ฟอร์แมต**
> **อ้างอิง:** `NOVELS_READER_V1_PLAN.md` · `NOVELS_READER_N1_1_MIGRATION_DESIGN.md`

---

## 1) Options

| # | Format | ลักษณะ |
|---|---|---|
| A | **Markdown** (CommonMark/GFM) | plain text + syntax, แปลงเป็น HTML ตอน render |
| B | **MDX** | Markdown + JSX components (ต้อง compile) |
| C | **Rich Text** (structured JSON, เช่น ProseMirror/Tiptap) | โครงสร้าง document เป็น JSON, render ด้วย schema ที่ควบคุม |
| D | **HTML** (sanitized) | เก็บ HTML โดยตรง, ต้อง sanitize เข้ม |

---

## 2) Comparison Matrix

คะแนน 1–5 (5 = ดีสุดในมิตินั้น)

| มิติ | Markdown | MDX | Rich Text (JSON) | HTML |
|---|---|---|---|---|
| Storage (ขนาด/พกพา/version) | 5 | 3 | 4 | 3 |
| SEO (SSR/structured) | 4 | 4 | 5 | 4 |
| Security (กัน XSS) | 4 | **1** | 5 | **2** |
| Editor Complexity (ต่ำ=ดี) | 5 | 1 | 3 | 2 |
| Migration Complexity (ต่ำ=ดี) | 5 | 2 | 3 | 3 |
| Future Creator Studio | 3 | 1 | **5** | 2 |
| Novel Reader Compatibility | 4 | 2 | **5** | 3 |
| **รวม (approx)** | 30 | 14 | **30** | 19 |

> Markdown กับ Rich Text ได้คะแนนรวมใกล้กัน แต่ตัดสินที่ **Security + Creator Studio + Reader control** (น้ำหนักธุรกิจระยะยาว)

---

## 3) Dimension Notes

### Storage
- Markdown: ข้อความสั้น/เบา, diff อ่านง่าย, เก็บ `text`
- MDX: text + JSX, ต้อง compile (มี dependency/ขั้นตอน)
- Rich Text: JSON (เก็บ `jsonb`) — ใหญ่กว่าเล็กน้อย แต่ structured + version ง่าย
- HTML: text ที่พองด้วย markup, diff ยาก

### SEO
- ทุกแบบ render เป็น HTML ฝั่ง server เพื่อ SEO ได้เท่ากันในทางเทคนิค
- Rich Text ควบคุม heading/structure → สร้าง semantic HTML/TOC ได้สม่ำเสมอที่สุด

### Security (สำคัญสุด)
- **MDX อันตรายที่สุด** — รัน JSX/JS; ห้ามใช้กับเนื้อหาที่ผู้ใช้/creator เป็นคนส่ง
- **HTML เสี่ยง stored XSS** — ถ้า sanitize พลาดครั้งเดียวก็รั่ว
- Markdown ปลอดภัยถ้าปิด raw HTML และ sanitize ผลลัพธ์
- **Rich Text ปลอดภัยสุด** — เก็บเป็น JSON, render ผ่าน **whitelist schema** (ไม่มี raw HTML/script)

### Editor Complexity
- Markdown: ง่ายสุด (textarea + preview) แต่ผู้เขียนต้องรู้ syntax
- MDX: ซับซ้อนสุด (compile pipeline, component registry, error handling)
- Rich Text: WYSIWYG (Tiptap/Lexical) — integrate กลาง แต่ UX ดีสุดสำหรับ Creator
- HTML: editor ดิบ UX แย่

### Migration Complexity
- Markdown: ย้ายง่ายมาก
- MDX: ต้องรักษา compile deps → เสี่ยง
- Rich Text: ต้องมี renderer + schema version (จัดการได้)
- HTML: ต้องมี sanitize pipeline ทุกครั้ง

### Future Creator Studio Compatibility
- **Rich Text ชนะชัด** — WYSIWYG, toolbar, embeds, undo/collab ในอนาคต
- Markdown พอใช้แต่จำกัด UX
- HTML/MDX ไม่เหมาะกับ creator ทั่วไป

### Novel Reader Compatibility
- Rich Text: render component ที่คุม typography/ระยะบรรทัด/TOC/รูป ได้สม่ำเสมอ
- Markdown: ดีถ้า styling ผ่าน prose
- HTML: ควบคุมคลาสได้ยาก
- MDX: เสี่ยง/ไม่ควรใช้กับ reader

---

## 4) PASS

- ทั้ง 4 แบบ “เก็บใน DB ได้” และ SSR เพื่อ SEO ได้
- โปรเจกต์มี Next.js SSR/RSC รองรับการ render ฝั่ง server
- Rich Text และ Markdown มี ecosystem ที่ maintain ดี

## 5) WARNING

- **MDX** เหมาะเฉพาะเนื้อหาที่เชื่อถือ 100% (docs ภายใน) — ไม่เหมาะ reader/creator
- **HTML** ต้องพึ่ง sanitizer + CSP อย่างเข้ม; ถ้าพลาด = XSS
- Rich Text ต้องเพิ่ม dependency (เช่น Tiptap) + schema validation/versioning (อนุมัติภายหลัง)
- ไม่ว่าฟอร์แมตใด: รูปภาพต้องผ่าน Storage policy + จำกัดชนิด/ขนาด

## 6) BLOCKER

- 🔴 **ห้ามเลือก MDX หรือ raw HTML** เป็นฟอร์แมตเนื้อหา reader/creator (ความเสี่ยง code execution / stored XSS)
- 🔴 ฟอร์แมตที่เลือกต้อง render ผ่าน **whitelist** เท่านั้น (ไม่มี raw script/iframe ตามอำเภอใจ)

---

## 7) Recommendation (ฟอร์แมตเดียว)

**Rich Text — structured JSON (ProseMirror/Tiptap-compatible) เก็บใน `jsonb`**

เหตุผลสรุป:
1. ปลอดภัยสุด (ไม่มี raw HTML/JSX, render ผ่าน schema ที่ควบคุม)
2. รองรับ Creator Studio (WYSIWYG) ในอนาคตโดยไม่ต้อง migrate ซ้ำ
3. Reader ควบคุม typography/TOC/embeds ได้สม่ำเสมอ + SEO ผ่านการ render ฝั่ง server
4. Migration/versioning ทำได้ (schemaVersion ใน JSON)

> MVP ใช้ rich-text subset: paragraph · heading · bold/italic · blockquote · list · link · image — ลดความซับซ้อน编辑器

---

## 8) Impact on N1.1 Schema (design note — ยังไม่แก้ไฟล์)

- แนะนำเปลี่ยน `chapters.content` จาก `text` → **`jsonb`** (เก็บ rich-text document)
- อาจเพิ่ม `content_html text` (optional cache สำหรับ SEO) ที่ generate จาก JSON — ไม่บังคับใน MVP
- ต้องกำหนด `schemaVersion` ภายใน JSON + validation ฝั่ง server
- **ยังไม่แก้ N1.1 / ไม่ apply migration ในรอบนี้**

---

## 9) Final Decision

```text
CONTENT FORMAT = RICH TEXT (JSON)
Storage        = chapters.content :: jsonb
Render         = server-side (whitelist schema → HTML)
Disallowed     = MDX, raw HTML (for reader/creator content)
Images         = Storage (novel-covers / novel-assets) + policy
```

---

*เอกสารนี้เป็น Review (Documentation Only) — ไม่มีการแก้ code/SQL/migration/commit/push/deploy*
