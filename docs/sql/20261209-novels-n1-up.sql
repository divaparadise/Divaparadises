-- ============================================================================
-- DIVAPARADISES — N1.9 Novels Reader Foundation (UP)
-- ----------------------------------------------------------------------------
-- สถานะ: DRAFT (revised N1.9B) — ยังไม่ apply · ยังไม่ commit
--   N1.9B: แยก policy anon/authenticated (B1) · write = staff only (B2)
-- เป้าหมาย: novels · chapters · bookshelf · reading_progress + RLS + grants
-- ไฟล์นี้ "ไม่มี begin/commit" — ผู้เรียกต้องครอบ transaction เอง
--   dry run : begin; \i <ไฟล์นี้>; <verify>; rollback;
--   apply   : psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f <ไฟล์นี้>
-- ⚠️ DO NOT APPLY ก่อนได้รับอนุมัติ
-- ============================================================================

-- 0) Preflight ---------------------------------------------------------------
do $preflight$
begin
  if to_regclass('auth.users') is null then
    raise exception 'PRECHECK_FAILED: auth.users not found';
  end if;
  if to_regprocedure('public.has_role_level(integer)') is null then
    raise exception 'PRECHECK_FAILED: public.has_role_level(integer) not found';
  end if;
end
$preflight$;

-- 1) novels ------------------------------------------------------------------
create table if not exists public.novels (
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
create index if not exists novels_pub_updated_idx on public.novels (is_published, updated_at desc);
create index if not exists novels_author_idx      on public.novels (author_id);

-- 2) chapters ----------------------------------------------------------------
create table if not exists public.chapters (
  id              uuid primary key default gen_random_uuid(),
  novel_id        uuid not null references public.novels(id) on delete cascade,
  slug            text not null,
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
  constraint chapters_slug_format          check (slug ~ '^[a-z0-9-]{1,120}$'),
  constraint chapters_order_pos            check (order_index >= 0),
  constraint chapters_content_obj          check (jsonb_typeof(content) = 'object'),
  constraint chapters_content_version_pos  check (content_version >= 1),
  constraint chapters_novel_slug           unique (novel_id, slug),
  constraint chapters_novel_order          unique (novel_id, order_index)
);
create index if not exists chapters_novel_order_idx on public.chapters (novel_id, order_index);

-- 3) bookshelf (read-own) ----------------------------------------------------
create table if not exists public.bookshelf (
  user_id    uuid not null references auth.users(id) on delete cascade,
  novel_id   uuid not null references public.novels(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, novel_id)
);

-- 4) reading_progress (read-own) --------------------------------------------
create table if not exists public.reading_progress (
  user_id    uuid not null references auth.users(id) on delete cascade,
  novel_id   uuid not null references public.novels(id) on delete cascade,
  chapter_id uuid references public.chapters(id) on delete set null,
  position   numeric not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, novel_id),
  constraint reading_progress_pos_nonneg check (position >= 0)
);
create index if not exists reading_progress_updated_idx
  on public.reading_progress (user_id, updated_at desc);

-- 5) RLS ---------------------------------------------------------------------
alter table public.novels           enable row level security;
alter table public.chapters         enable row level security;
alter table public.bookshelf        enable row level security;
alter table public.reading_progress enable row level security;

-- 5b) RLS policies — REVISED N1.9B ------------------------------------------
-- B1: anon ไม่มี EXECUTE บน has_role_level → policy ที่ anon ต้องไม่เรียกฟังก์ชันนี้
-- B2: N1 write = staff (owner/super_admin) เท่านั้น จนกว่า Creator Program พร้อม

-- novels: read (anon = published only)
drop policy if exists novels_read_public on public.novels;
drop policy if exists novels_read_published on public.novels; -- legacy name
create policy novels_read_public on public.novels
  for select to anon
  using (is_published = true);

-- novels: read (authenticated = published | author | staff)
drop policy if exists novels_read_authed on public.novels;
create policy novels_read_authed on public.novels
  for select to authenticated
  using (is_published = true or author_id = auth.uid() or public.has_role_level(90));

-- novels: write (staff only — N1)
drop policy if exists novels_write_staff on public.novels;
drop policy if exists novels_write_author on public.novels;   -- legacy name
create policy novels_write_staff on public.novels
  for all to authenticated
  using (public.has_role_level(90))
  with check (public.has_role_level(90));

-- chapters: read (anon = published chapter in published novel)
drop policy if exists chapters_read_public on public.chapters;
drop policy if exists chapters_read on public.chapters;       -- legacy name
create policy chapters_read_public on public.chapters
  for select to anon
  using (
    status = 'published'
    and exists (select 1 from public.novels n
                where n.id = chapters.novel_id and n.is_published = true)
  );

-- chapters: read (authenticated = published | novel author | staff)
drop policy if exists chapters_read_authed on public.chapters;
create policy chapters_read_authed on public.chapters
  for select to authenticated
  using (
    ( status = 'published'
      and exists (select 1 from public.novels n
                  where n.id = chapters.novel_id and n.is_published = true) )
    or exists (select 1 from public.novels n
               where n.id = chapters.novel_id and n.author_id = auth.uid())
    or public.has_role_level(90)
  );

-- chapters: write (staff only — N1)
drop policy if exists chapters_write_staff on public.chapters;
drop policy if exists chapters_write on public.chapters;      -- legacy name
create policy chapters_write_staff on public.chapters
  for all to authenticated
  using (public.has_role_level(90))
  with check (public.has_role_level(90));

-- bookshelf / reading_progress (read-own — unchanged)
drop policy if exists bookshelf_own on public.bookshelf;
create policy bookshelf_own on public.bookshelf
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists reading_progress_own on public.reading_progress;
create policy reading_progress_own on public.reading_progress
  for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 6) Grants (RLS บังคับระดับแถว) --------------------------------------------
revoke all on public.novels           from anon, authenticated;
grant select on public.novels         to anon, authenticated;
grant insert, update, delete on public.novels to authenticated;

revoke all on public.chapters         from anon, authenticated;
grant select on public.chapters       to anon, authenticated;
grant insert, update, delete on public.chapters to authenticated;

revoke all on public.bookshelf        from anon, authenticated;
grant select, insert, update, delete on public.bookshelf to authenticated;

revoke all on public.reading_progress from anon, authenticated;
grant select, insert, update, delete on public.reading_progress to authenticated;

-- END OF FILE — N1.9 UP (DRAFT)
