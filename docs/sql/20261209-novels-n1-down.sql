-- ============================================================================
-- DIVAPARADISES — N1.9 Novels Reader Foundation (DOWN)
-- ----------------------------------------------------------------------------
-- สถานะ: DRAFT — ยังไม่ apply
-- ⚠️ DROP ตาราง = ข้อมูลหายทั้งหมด — ใช้เมื่อ rollback เท่านั้น
-- ไฟล์นี้ "ไม่มี begin/commit" — ผู้เรียกต้องครอบ transaction เอง
-- ============================================================================

-- 1) policies (drop ก่อนตาราง) — รวมชื่อใหม่ N1.9B + ชื่อเดิม (legacy)
drop policy if exists reading_progress_own  on public.reading_progress;
drop policy if exists bookshelf_own         on public.bookshelf;
drop policy if exists chapters_write_staff   on public.chapters;
drop policy if exists chapters_write         on public.chapters;      -- legacy
drop policy if exists chapters_read_authed   on public.chapters;
drop policy if exists chapters_read_public   on public.chapters;
drop policy if exists chapters_read          on public.chapters;      -- legacy
drop policy if exists novels_write_staff     on public.novels;
drop policy if exists novels_write_author    on public.novels;        -- legacy
drop policy if exists novels_read_authed     on public.novels;
drop policy if exists novels_read_public     on public.novels;
drop policy if exists novels_read_published  on public.novels;        -- legacy

-- 2) tables (ลำดับย้อน FK: reading_progress/bookshelf -> chapters -> novels)
drop table if exists public.reading_progress;
drop table if exists public.bookshelf;
drop table if exists public.chapters;
drop table if exists public.novels;

-- END OF FILE — N1.9 DOWN (DRAFT)
