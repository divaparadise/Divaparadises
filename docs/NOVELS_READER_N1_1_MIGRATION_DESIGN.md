# NOVELS READER V1 — N1.1 MIGRATION DESIGN (Design Only)

> **สถานะ:** 📘 Design / Draft (revised N1.4) — **ยังไม่ apply/สร้างตาราง/bucket/commit**
> **Phase:** N1.1 (Database/Migration/RLS/Storage/Dry Run) · **Revised:** N1.4 (Rich Text JSON)
> **อ้างอิง:** N1.2 (format = Rich Text JSON) · N1.3 (schema design) · Canon V1.2
> **ขอบเขตตาราง:** `novels` · `chapters` · `bookshelf` · `reading_progress`
> **ห้าม:** Apply SQL · Create tables · Create buckets · Commit/Push/Deploy (ในรอบนี้)

---

## 1) Scope & Non-Goals

**อยู่ในขอบเขต (N1.1):** ออกแบบ schema, RLS, storage, migration (up/down) และ dry-run plan
**ไม่อยู่ในขอบเขต:** เขียน application code, สร้าง route/UI, seed เนื้อหาจริง, premium/comments/author pages

---

## 2) Current State (reuse)

- Supabase = SoT ของ auth/profile/roles/inventory
- รูปแบบ RLS เดิม: read-only + mutation ผ่าน RPC/route handler (inventory), staff ผ่าน `has_role_level(90)`
- `getCurrentUser` / `createClient` (server) พร้อมใช้
- Storage: มีรูปแบบ bucket + policy จาก Phase 2D (avatars/covers) เป็นแนวทาง
- ยังไม่มีตาราง novels/chapters/bookshelf/reading_progress

---

## 3) Schema Proposal (DRAFT — ยังไม่ apply)

```sql
-- ===== DRAFT ONLY — DO NOT APPLY =====

-- novels
create table public.novels (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  title        text not null,
  synopsis     text,
  author_id    uuid not null references auth.users(id) on delete restrict,
  cover_url    text,
  status       text not null default 'draft'
                 check (status in ('draft','ongoing','completed','archived')),
  category     text,
  is_published boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint novels_slug_format check (slug ~ '^[a-z0-9-]{3,120}$'),
  constraint novels_title_len  check (char_length(title) between 1 and 200)
);
create index novels_pub_updated_idx on public.novels (is_published, updated_at desc);
create index novels_author_idx      on public.novels (author_id);

-- chapters
create table public.chapters (
  id          uuid primary key default gen_random_uuid(),
  novel_id    uuid not null references public.novels(id) on delete cascade,
  slug        text not null,
  title           text not null,
  content         jsonb not null default '{"type":"doc","content":[]}'::jsonb,
  content_version smallint not null default 1,
  content_html    text,
  order_index     integer not null,
  status          text not null default 'draft'
                    check (status in ('draft','published')),
  is_free         boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint chapters_slug_format check (slug ~ '^[a-z0-9-]{1,120}$'),
  constraint chapters_order_pos   check (order_index >= 0),
  constraint chapters_content_version_pos check (content_version >= 1),
  constraint chapters_novel_slug  unique (novel_id, slug),
  constraint chapters_novel_order unique (novel_id, order_index)
);
create index chapters_novel_order_idx on public.chapters (novel_id, order_index);

-- bookshelf (read-own)
create table public.bookshelf (
  user_id    uuid not null references auth.users(id) on delete cascade,
  novel_id   uuid not null references public.novels(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, novel_id)
);

-- reading_progress (read-own)
create table public.reading_progress (
  user_id    uuid not null references auth.users(id) on delete cascade,
  novel_id   uuid not null references public.novels(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete set null,
  position   numeric not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, novel_id),
  constraint reading_progress_pos_nonneg check (position >= 0)
);
create index reading_progress_updated_idx on public.reading_progress (user_id, updated_at desc);
```

**Design notes**
- `author_id` อ้าง `auth.users` (ยังไม่ผูก `creator_tracks` — รอ Phase Creator)
- `content` = **ProseMirror doc (JSON)** — เก็บเฉพาะ `doc` (ไม่มี wrapper) · render ผ่าน whitelist (ดู N1.3) · **ไม่เก็บ raw HTML**
- `content_version` = schema version (default 1) แยกเป็นคอลัมน์ · `content_html` = optional SEO cache (nullable, generate จาก JSON)
- `is_free` เตรียม premium อนาคต (N1 ยัง `true` ทั้งหมด)
- `order_index` + `unique(novel_id, order_index)` กันตอนซ้ำลำดับ

---

## 4) RLS Proposal (DRAFT)

**หลัก:** public อ่านได้เฉพาะ published; เจ้าของอ่าน/เขียนของตัวเอง; staff (≥90) เห็น/จัดการได้; draft ห้ามรั่ว

```sql
-- novels: เปิด RLS
alter table public.novels enable row level security;

-- อ่าน: published = ทุกคน (anon+authenticated) ; draft = author/staff
create policy novels_read_published on public.novels
  for select to anon, authenticated
  using (
    is_published = true
    or author_id = auth.uid()
    or public.has_role_level(90)
  );

-- เขียน: author ของตัวเอง หรือ staff
create policy novels_write_author on public.novels
  for all to authenticated
  using (author_id = auth.uid() or public.has_role_level(90))
  with check (author_id = auth.uid() or public.has_role_level(90));

-- chapters: RLS
alter table public.chapters enable row level security;

create policy chapters_read_published on public.chapters
  for select to anon, authenticated
  using (
    ( status = 'published'
      and exists (select 1 from public.novels n
                  where n.id = novel_id and n.is_published = true) )
    or exists (select 1 from public.novels n
               where n.id = novel_id
                 and (n.author_id = auth.uid() or public.has_role_level(90)))
  );

create policy chapters_write_author on public.chapters
  for all to authenticated
  using (exists (select 1 from public.novels n
                 where n.id = novel_id
                   and (n.author_id = auth.uid() or public.has_role_level(90))))
  with check (exists (select 1 from public.novels n
                 where n.id = novel_id
                   and (n.author_id = auth.uid() or public.has_role_level(90))));

-- bookshelf / reading_progress: read-own + write-own
alter table public.bookshelf enable row level security;
alter table public.reading_progress enable row level security;

create policy bookshelf_own on public.bookshelf
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy reading_progress_own on public.reading_progress
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
```

**Grants (สำคัญ):** ตาราง `novels`/`chapters` ต้อง `grant select` ให้ `anon` (อ่าน public) และ `authenticated`; `bookshelf`/`reading_progress` ให้ `authenticated` เท่านั้น
> ต้อง `revoke` สิทธิ์เขียนตรงจาก anon/authenticated ที่ไม่ต้องการ และให้เขียนผ่าน policy/RPC ตามแบบเดิม

---

## 5) Storage Proposal (DRAFT — ยังไม่สร้าง bucket)

- **Bucket:** `novel-covers` (public read)
- **Path:** `covers/{author_id}/{novel_id}.webp`
- **Policies:**
  - `select` (public): ทุกคนอ่านได้ (หรือ `to public` ตามนโยบายเดิม)
  - `insert/update/delete`: เฉพาะ `foldername(name)[2] = auth.uid()` หรือ `has_role_level(90)`
- **ข้อจำกัด:** จำกัดชนิดไฟล์ (webp/jpg/png) + ขนาด (เช่น ≤ 2 MB) ที่ชั้นแอป + ตั้ง `next.config` qualities ตามเดิม

---

## 6) Migration Design (DRAFT — ไม่ apply)

**ไฟล์รูปแบบเดียวกับ `docs/sql/` (up/down):**
- `2026120X-novels-n1-up.sql` / `-down.sql`
- ใช้ `begin; ... commit;` และ `create table if not exists`, `drop policy if exists` (idempotent)

**ลำดับ UP:**
1. `create table novels`
2. `create table chapters` (FK novels)
3. `create table bookshelf`, `reading_progress`
4. `enable row level security` + policies + grants
5. ไม่ seed ข้อมูล (Owner เพิ่มเนื้อหาภายหลังผ่าน UI/backoffice)

**ลำดับ DOWN (ย้อนกลับ):** drop policies → `reading_progress` → `bookshelf` → `chapters` → `novels`

**Preflight (ดักก่อน apply):** ตรวจว่าไม่มีตารางชื่อซ้ำ, มี `auth.users`, มีฟังก์ชัน `has_role_level`

---

## 7) Dry Run Plan (ไม่ apply จริงในรอบนี้)

1. วางไฟล์ up/down (draft) แล้ว review ด้วยกัน
2. รันใน **transaction + rollback** บน Supabase (หรือ staging/branch):
   `begin; <up>; select ...; rollback;`
3. ตรวจ: tables/indexes/constraints/policies ถูกสร้างใน transaction แล้ว rollback ไม่ค้าง
4. ตรวจ negative: insert chapter `status=draft` แล้ว anon select ต้องไม่เห็น; published แล้วต้องเห็น
5. ตรวจ FK/cascade ด้วยข้อมูลทดสอบ (แล้ว rollback)
6. ผ่านครบ → ขออนุมัติ apply จริง (แยกขั้น)

---

## 8) MVP Recommendation (N1)

- Owner-authored content เท่านั้น
- public read: novels/chapters published
- bookshelf + reading_progress สำหรับผู้ล็อกอิน (read-own/write-own)
- SEO metadata + sitemap (ทำตอน implement UI)
- **ไม่ทำ:** premium, comments, likes, author pages สาธารณะ, Studio

## 9) Future Expansion Notes

- **Premium:** ใช้ `is_free` + policy ที่อ้าง wallet/entitlement (Phase 4) — ยังไม่ทำ
- **Comments/Likes:** ต้องมี moderation + rate limit ก่อน
- **Author pages:** ผูก `creator_tracks` (Phase Creator)
- **Search:** เพิ่ม `tsvector` + GIN index (อนาคต)
- **Series/Tags/Translation:** คอลัมน์/ตารางเสริมภายหลัง
- **Analytics:** view count แยกตาราง (เลี่ยงเขียนทับ novels)

## 10) Risks

| ความเสี่ยง | ระดับ | จัดการ |
|---|---|---|
| XSS จาก `content` | สูง | sanitize ที่ชั้นเขียน/อ่าน + CSP (ต้องเลือกไลบรารี) |
| Draft/premium รั่ว | สูง | RLS ตาม §4 + ทดสอบ negative |
| anon read หนัก | กลาง | index `(is_published, updated_at)` + pagination |
| Progress เขียนถี่ | กลาง | throttle/debounce + เขียนผ่าน server |
| Slug ซ้ำ/ไทย | กลาง | normalize + UNIQUE |
| Storage abuse | กลาง | จำกัดชนิด/ขนาด + folder policy |

---

## 11) Status

| ด้าน | สถานะ |
|---|---|
| Schema design | ✅ เสร็จ (draft) |
| RLS design | ✅ เสร็จ (draft) |
| Storage design | ✅ เสร็จ (draft) |
| Migration design (up/down) | ✅ เสร็จ (draft) |
| Dry run plan | ✅ พร้อมทำเมื่ออนุมัติ |
| Apply / Create | ❌ ยังไม่ทำ (ห้ามในรอบนี้) |

---

*เอกสารนี้เป็น Design (Documentation Only) — ไม่มีการ apply SQL/สร้างตาราง/bucket/commit/push/deploy*
