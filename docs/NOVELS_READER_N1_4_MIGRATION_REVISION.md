# NOVELS READER V1 — N1.4 MIGRATION DESIGN REVISION

> **สถานะ:** 📘 Analysis/Design (Documentation Only) — ไม่ apply SQL/ไม่สร้างตาราง/migration file/ไม่ commit
> **Phase:** N1.4 (revise N1.1 ให้ตรง Rich Text JSON)
> **อ้างอิง:** N1.1 (migration design) · N1.2 (format = Rich Text JSON) · N1.3 (schema design)

---

## 1) Review Summary

| เอกสาร | สาระ |
|---|---|
| N1.1 | schema/RLS/storage/migration draft (เดิม `chapters.content text`) |
| N1.2 | decision: Rich Text JSON (ไม่ใช้ Markdown/MDX/HTML) |
| N1.3 | Tiptap/ProseMirror schema (whitelist nodes/marks, versioning, validate, render) |

---

## 2) Schema Changes Identified (จาก N1.1 → N1.4)

| # | เปลี่ยน | เหตุผล |
|---|---|---|
| 1 | `chapters.content`: `text` → **`jsonb`** | เก็บ rich-text document (ProseMirror) |
| 2 | เพิ่ม `chapters.content_version smallint default 1` | version ของ schema (แยกคอลัมน์) |
| 3 | เพิ่ม (optional) `chapters.content_html text` | SEO cache — **ไม่ใช้ใน MVP** |
| 4 | เพิ่ม constraint `jsonb_typeof(content) = 'object'` | กันค่าไม่ใช่ object |
| 5 | เพิ่ม constraint `content_version >= 1` | sanity |
| novels / bookshelf / reading_progress | **ไม่เปลี่ยน** | |

---

## 3) Final Schema Proposal (chapters — DRAFT)

```sql
-- DRAFT ONLY (ยังไม่ apply)
create table public.chapters (
  id              uuid primary key default gen_random_uuid(),
  novel_id        uuid not null references public.novels(id) on delete cascade,
  slug            text not null,
  title           text not null,
  content         jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  content_version smallint not null default 1,
  content_html    text,                       -- optional cache (unused in MVP)
  order_index     integer not null,
  status          text not null default 'draft'
                    check (status in ('draft','published')),
  is_free         boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint chapters_slug_format check (slug ~ '^[a-z0-9-]{1,120}$'),
  constraint chapters_order_pos   check (order_index >= 0),
  constraint chapters_content_obj check (jsonb_typeof(content) = 'object'),
  constraint chapters_content_version_pos check (content_version >= 1),
  constraint chapters_novel_slug  unique (novel_id, slug),
  constraint chapters_novel_order unique (novel_id, order_index)
);
create index chapters_novel_order_idx on public.chapters (novel_id, order_index);
```

**Decision (revises N1.3 wrapper):** เก็บ **`doc` เดียว** ใน `content` และเก็บ version ในคอลัมน์ `content_version` (ไม่ฝัง `v` ใน JSON) → เลี่ยงข้อมูลซ้ำ + บังคับ version ที่ DB ได้ · renderer ประกอบ `{v: content_version, doc: content}` เอง

---

## 4) Impact Review

| ด้าน | ผลกระทบ | สรุป |
|---|---|---|
| **RLS** | ไม่เปลี่ยน (JSON ไม่กระทบ policy) | ✅ |
| **Indexes** | คงเดิม (novel_id, order_index) · (อนาคต) GIN บน `content` เมื่อทำ search | ✅ |
| **Storage** | ไม่เปลี่ยน (รูปผ่าน `novel-covers`/`novel-assets` + policy) | ✅ |
| **SEO** | RSC render จาก JSON · `content_html` เป็น optional cache (MVP ยังไม่ใช้) · JSON-LD คงเดิม | ✅ |
| **Future Creator Studio** | Tiptap JSON ใช้ต่อได้ทันที ไม่ต้อง migrate | ✅ |
| **Reader Experience** | render ผ่าน whitelist → typography/TOC สม่ำเสมอ | ✅ |
| **Validation** | DB บังคับแค่ type object/version ≥1 · เนื้อหา node/mark ต้อง validate ที่ app (zod) | ⚠️ |

---

## 5) Dry Run Readiness Assessment

| เงื่อนไข | สถานะ |
|---|---|
| Schema final draft | ✅ พร้อม |
| RLS design | ✅ พร้อม |
| Migration up/down draft (SQL file) | ❌ ยังไม่สร้าง (ห้ามในรอบนี้) |
| Validator (zod) + Renderer | ❌ ยังไม่มี (ต้องมีก่อน content E2E) |
| **DB-level dry run** (tables/RLS ใน transaction+rollback) | 🟡 พร้อมทำได้ **เมื่ออนุมัติ migration draft** (ไม่ต้องรอ renderer) |
| **Content E2E dry run** (insert JSON → render) | 🔴 ต้องรอ validator + renderer |

---

## 6) PASS

- Schema ทั้ง 4 ตารางสอดคล้อง Rich Text JSON
- `novels/bookshelf/reading_progress` ไม่ต้องแก้
- RLS/Index/Storage/SEO ไม่ถูกกระทบเชิงลบ
- มี constraint กัน `content` ไม่ใช่ object

## 7) WARNING

- DB **ไม่สามารถ** บังคับ node/mark whitelist ได้ → ต้องพึ่ง app validation (zod) + renderer whitelist
- `content_html` cache เสี่ยง stale → แนะนำ **ไม่ใช้ใน MVP** (RSC render พอ)
- เอกสาร JSON ใหญ่ → ต้องมี size/node limits ที่ชั้น app
- GIN index สำหรับ search = อนาคต (ยังไม่ต้อง)

## 8) BLOCKER

- 🔴 ยัง **ห้าม apply/สร้างตาราง** จนกว่าจะอนุมัติ migration draft + dry run
- 🔴 ห้ามเก็บ raw HTML/MDX ใน `content` (ต้องเป็น JSON ตาม N1.3)
- 🔴 Content E2E ต้องรอ validator + renderer ก่อน

## 9) Migration Revision Notes (สิ่งที่แก้ใน N1.1)

- `chapters.content` → `jsonb` (default empty doc)
- เพิ่ม `content_version smallint default 1` + check ≥1
- เพิ่ม `content_html text` (optional, unused MVP)
- เพิ่ม check `jsonb_typeof(content)='object'`
- Design notes อัปเดต: content = ProseMirror doc, ไม่มี wrapper, ไม่เก็บ raw HTML

## 10) Final Recommendation

```text
STRUCTURE (final, draft):
  content         jsonb  = ProseMirror doc (object)
  content_version smallint default 1 (>=1)
  content_html    text NULL (optional; NOT used in MVP)
NEXT:
  1) อนุมัติ migration draft (สร้างไฟล์ up/down ในขั้นถัดไป)
  2) DB-level dry run (transaction + rollback) — ยังไม่ทำในรอบนี้
  3) สร้าง validator (zod) + renderer (RSC) ก่อน content E2E
```

---

*เอกสารนี้เป็น Analysis/Design (Documentation Only) — ไม่มีการ apply SQL/สร้างตาราง/migration file/commit/push/deploy*
