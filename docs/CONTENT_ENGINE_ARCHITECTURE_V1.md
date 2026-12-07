# CONTENT ENGINE ARCHITECTURE V1 — DIVAPARADISES.COM

> **สถานะ:** 📘 Planning (Documentation Only) — ไม่เขียนโค้ด/ไม่ SQL/ไม่ migration/ไม่ dry run/ไม่ UI/ไม่ commit ยกเว้น N1.6
> **Phase:** N1.7 (Content Engine Planning)
> **Decision:** ✅ **Tiptap = official Rich Text Editor** ของ DIVAPARADISES Content Engine
> **ใช้ร่วมกับ:** N1.2 (Rich Text JSON) · N1.3 (schema) · N1.5 (validator/renderer spec)

---

## 0) Decision — Tiptap Approved

```text
EDITOR      = Tiptap (ProseMirror based)
REPRESENTATION = ProseMirror JSON (whitelist)
SCOPE       = shared Content Engine (Novels, Articles, Tarot, Dev Logs, Community, Studio)
SERVER RENDER = independent of Tiptap (render จาก JSON) — ไม่ต้องรัน Tiptap บน server
```

---

## 1) CONTENT ENGINE ARCHITECTURE

### 1.1 Content Flow

```text
[Editor (Tiptap)]
      │  JSON (ProseMirror)
      ▼
[Client pre-validate]  (UX เสริม)
      ▼
[WRITE Validation — zod whitelist + limits]   ← server authoritative
      ▼
[Storage: content jsonb + content_version]
      ▼
[READ → version upgrade (ถ้าเก่า) ]
      ▼
[RENDER Validation (drop unknown) ] → [RSC Renderer] → semantic HTML
      ▼
[SEO: metadata / JSON-LD / sitemap]  +  [A11y]  +  [Optional content_html cache]
```

### 1.2 Shared Engine vs Domain Data

> **หลัก:** ใช้ “engine library ร่วม” (validator + renderer + versioning) แต่ **แยกตารางต่อโดเมน** (ตาม Canon domain separation) — ไม่ใช้ตาราง content ก้อนเดียวรวมทุกอย่าง

| โมดูล | ตาราง/โดเมน | ใช้ engine |
|---|---|---|
| Novels | `novels`/`chapters` | ✅ |
| Articles | `articles` (อนาคต) | ✅ |
| Tarot | `tarot_articles` (อนาคต) | ✅ |
| Dev Logs | `dev_logs` (อนาคต) | ✅ |
| Community Posts | `posts` (อนาคต) | ✅ |
| Creator Studio | ใช้ engine เดียวกัน | ✅ |

### 1.3 Storage Contract (ทุกโดเมน)
```text
content         jsonb   = ProseMirror doc (object)
content_version smallint = schema version
content_html    text?    = optional cache (not MVP)
```

---

## 2) TIPTAP STRATEGY

### 2.1 Required Extensions (MVP)
| Extension | ใช้ทำ | หมายเหตุ |
|---|---|---|
| `StarterKit` (configured) | paragraph, heading, bold/italic/strike/code, blockquote, lists, codeBlock, hardBreak, hr, history | **ตั้ง heading levels = [1,2,3]**, ปิด node ที่ไม่ใช้ |
| `Link` (custom) | link mark | validate scheme (http/https/mailto/relative) |
| `Image` (custom) | image node | บังคับ internal src + alt |
| `CharacterCount` | limits | ใช้ร่วม validation (ไม่ใช่ security) |
| `Placeholder` | UX | optional แต่แนะนำ |

### 2.2 Optional Extensions (ภายหลัง)
- `CodeBlockLowlight` (syntax highlight — ไม่รันโค้ด)
- `Mention` / `Comments` (ต้องเพิ่ม node + version bump + moderation)
- `Table` (ต้องขยาย whitelist + renderer)
- `TaskList`, `Highlight` (ต้องอนุมัติ node/mark ใหม่)

### 2.3 Forbidden Extensions (ห้าม)
- `Html` / raw HTML node
- `Iframe` / `Youtube` / `Embed` (iframe = XSS/clickjacking)
- `Script`/custom code execution ใด ๆ
- File upload handler ที่ไม่ผ่าน Storage policy
- Collaboration (Yjs) **ก่อน** อนุมัติ + security review
- Extensions ที่เพิ่ม `style`/`class`/`id` จากผู้ใช้

### 2.4 Security Implications
- ปิด raw HTML paste + paste rules ตัด node แปลก
- link scheme + image src policy บังคับที่ editor **และ** server
- renderer independent — ไม่พึ่ง Tiptap ฝั่ง server (ลด attack surface)
- ไม่มีทาง render `dangerouslySetInnerHTML` จาก JSON

### 2.5 Performance Considerations
- editor bundle = client-only, lazy load
- หลีกเลี่ยง extension หนักใน MVP (table/collab)
- CharacterCount + limits (nodes/text/images)
- renderer: stream/partial, TOC คำนวณฝั่ง server, cache `content_html` เฉพาะเมื่อจำเป็น

### 2.6 Future Compatibility
- JSON = ProseMirror มาตรฐาน → Studio/Collab ต่อยอดได้
- version + upgrade chain รองรับการเพิ่ม node/mark ในอนาคต
- engine ใช้ร่วมทุกโมดูลโดยไม่ผูกกับ Tiptap เวอร์ชันใดเวอร์ชันหนึ่ง

---

## 3) VALIDATOR IMPLEMENTATION PLAN (design only)

### 3.1 Validation Flow
1. Client pre-validate (UX) — ไม่ใช่ security
2. **Server authoritative validate** ก่อน persist
3. ผ่าน → เก็บ `content` + `content_version = CURRENT`
4. Read → validate ซ้ำตอน render (drop unknown)

### 3.2 Zod Integration
- Recursive **discriminated union** บน `type`
- แยก module `content/schema` (versioned: `v1`)
- Map `content_version` → schema ที่ตรงกัน
- Shared ระหว่าง server (write) และ render sanitize

### 3.3 Node Validation
- `heading`: level ∈ {1,2,3}
- `orderedList`: start ≥ 1 (ถ้ามี)
- `codeBlock`: language ∈ {txt}
- `image`: `src` internal + `alt` required
- depth/nodes/text limits ตาม N1.5

### 3.4 Mark Validation
- whitelist: bold/italic/strike/code/link
- ไม่ซ้อน mark ผิดรูปแบบ
- link: scheme + ความยาว

### 3.5 Link Validation
- อนุญาต `http/https/mailto/relative`
- ปฏิเสธ `javascript:`/`data:`/unknown
- default `rel="noopener noreferrer"` เมื่อ `target=_blank` (render)

### 3.6 Image Validation
- `src` internal storage เท่านั้น
- `alt` บังคับ · จำนวน ≤ 50 · ขนาด ≤ limit (ชั้นแอป)
- ปฏิเสธ external/`data:`

### 3.7 Paste Sanitization
- map HTML → allowed nodes
- strip dangerous tags/attrs
- cap + แจ้งผู้ใช้เมื่อเกิน limit
- **re-validate server** หลัง paste

### 3.8 Version Validation
- write: `content_version = CURRENT`
- read: `< CURRENT` → upgrade; `> CURRENT` → fail safe

### 3.9 Error Handling
- error code ชัด (INVALID_NODE/MARK/ATTR/LINK/IMAGE/LIMIT)
- HTTP 400/422 · **ไม่บันทึกบางส่วน**
- log (ไม่เก็บ PII/เนื้อหาเต็ม) · ข้อความผู้ใช้เข้าใจง่าย

---

## 4) RENDERER IMPLEMENTATION PLAN (design only)

### 4.1 Server Rendering
- RSC Component `RichText({ doc, version })`
- **ไม่ใช้ Tiptap บน server** — map JSON → React elements
- ไม่มี `dangerouslySetInnerHTML`

### 4.2 Node Mapping
| Node | Element |
|---|---|
| doc | fragment |
| paragraph | `<p>` |
| heading | `<h1..h3>` (+ anchor id จาก slug) |
| blockquote | `<blockquote>` |
| bulletList / orderedList | `<ul>`/`<ol>` |
| listItem | `<li>` |
| codeBlock | `<pre><code>` |
| hardBreak | `<br>` |
| horizontalRule | `<hr>` |
| image | `<figure><img/></figure>` |

### 4.3 Mark Mapping (deterministic)
`link → code → bold → italic → strike` (ลำดับคงที่)

### 4.4 Image Rendering
- `next/image` · width/height หรือ aspect ratio · `alt`
- internal src เท่านั้น · lazy + placeholder

### 4.5 SEO Output
- semantic HTML + metadata (novel/chapter)
- JSON-LD: `Book`/`Chapter`
- sitemap เฉพาะ published · draft noindex · canonical

### 4.6 TOC Generation
- สแกน heading 1–3 → list + anchor (renderer สร้าง slug)
- ไม่รับ `id` จากผู้ใช้

### 4.7 Accessibility
- heading order · alt · link text · TOC keyboard · contrast

### 4.8 Performance
- stream/partial render · stable keys · memo ต่อ node
- จำกัดขนาด doc · หลีกเลี่ยง re-render ทั้งหน้า

### 4.9 Caching Strategy
- RSC cache tag ต่อ novel/chapter (revalidate on save)
- optional `content_html` keyed by (`content_version`,`updated_at`)
- invalidate เมื่อ publish/unpublish/แก้เนื้อหา

---

## 5) CONTENT ENGINE ROADMAP

| Phase | งาน | ผลลัพธ์ | DB |
|---|---|---|---|
| **N1.8** | Content Engine Foundation — validator + renderer library + fixtures + tests | ใช้ซ้ำได้ทุกโมดูล (ยังไม่มี UI) | ไม่มี |
| **N1.9** | Migration draft + DB-level dry run + bucket `novel-covers` | ตาราง/RLS/storage พร้อม (ยังไม่ apply จนอนุมัติ) | draft/ dry run |
| **N1.10** | Novels Reader UI (catalog/detail/reader/bookshelf/progress) + SEO | Reader Experience ใช้งานได้ | apply เมื่ออนุมัติ |
| **N1.11** | Novels Studio (owner authoring: Tiptap + publish) | Owner เขียน/เผยแพร่ได้ | ใช้ apply แล้ว |
| **Future** | Articles → Tarot → Dev Logs → Community Posts → Creator Studio | ใช้ engine เดียวกัน | ทีละโดเมน |

**Future Expansion Strategy**
- **Articles:** ตาราง `articles` + engine เดิม (content jsonb/version)
- **Tarot:** `tarot_articles` (content) + static card data
- **Dev Logs:** `dev_logs` (content) — Owner ก่อน
- **Community Posts:** `posts` (content) + moderation + rate limit ก่อนเปิด
- **Creator Studio:** engine เดียว + collaboration/comments (version bump + security review)

---

## 6) PASS

- Content Engine architecture ครบ flow (edit→validate→store→render→SEO→version)
- Tiptap = ProseMirror JSON → ใช้ร่วมทุกโมดูล ไม่ lock-in
- validator/renderer plan สอดคล้อง N1.5 (whitelist, no raw HTML)
- shared library + per-domain tables → ตรง Canon domain separation

## 7) WARNING

- ต้องติดตั้ง/อนุมัติ dependency Tiptap (+ extension เสริม) ก่อน N1.8
- paste sanitizer + large doc ต้องมี test/benchmark จริง
- anon read + bucket policy ต้องทดสอบก่อนเปิด public (N1.9/N1.10)
- collaboration/comments = version bump + security review
- `content_html` cache เสี่ยง stale → optional

## 8) BLOCKER

- 🔴 รอบนี้เป็น planning เท่านั้น — **ห้ามสร้าง table/migration/apply/dry run/UI**
- 🔴 N1.8 ต้องมี validator+renderer จริงก่อน content E2E
- 🔴 N1.9 ต้องมี migration draft + dry run + อนุมัติก่อน apply
- 🔴 ห้าม render raw HTML / ใช้ MDX ใน content

---

## 9) Final Recommendation

```text
TIPTAP : approved (client-only editor) · ProseMirror JSON
ENGINE : shared library (validator + renderer + versioning) in app
DATA   : per-domain tables (content jsonb + content_version) — not one giant table
ORDER  : N1.8 (engine lib) → N1.9 (migration draft + dry run + bucket)
         → N1.10 (Reader UI) → N1.11 (Studio) → Future (Articles/Tarot/Dev/Community)
NOW    : planning only — no code/DB/UI
```

---

*เอกสารนี้เป็น Planning (Documentation Only) — ไม่มีการเขียนโค้ด/SQL/migration/dry run/UI/commit ยกเว้น N1.6 ที่ commit แล้ว*
