-- ===========================================================================
-- DIVAPARADISES — Phase 2A.1 Profiles Completion (DOWN / Rollback)
-- ใช้ย้อนกลับเฉพาะ 2A.1 (คอลัมน์/constraint/สิทธิ์) · ไม่แตะข้อมูลเดิม
-- ===========================================================================
begin;

-- 4) คืนสิทธิ์เดิมของตาราง profiles
revoke update (
  display_name, username, avatar_url, cover_url, bio,
  country, country_name, date_of_birth, date_of_birth_visibility,
  account_name, avatar_initials
) on public.profiles from authenticated;

revoke select on public.profiles from authenticated;

grant select, insert, update, delete, truncate, references, trigger
  on public.profiles to anon, authenticated;

-- 3) ลบ CHECK constraints
alter table public.profiles
  drop constraint if exists profiles_display_name_len,
  drop constraint if exists profiles_bio_len,
  drop constraint if exists profiles_username_format,
  drop constraint if exists profiles_dob_visibility,
  drop constraint if exists profiles_level_min,
  drop constraint if exists profiles_exp_nonneg,
  drop constraint if exists profiles_points_nonneg;

-- 1–2) ลบคอลัมน์ที่เพิ่ม (ข้อมูลในคอลัมน์เหล่านี้จะหาย)
alter table public.profiles
  drop column if exists display_name,
  drop column if exists cover_url,
  drop column if exists date_of_birth,
  drop column if exists date_of_birth_visibility,
  drop column if exists level,
  drop column if exists exp,
  drop column if exists points;

commit;

-- ทางเลือกที่ปลอดภัยกว่า: restore จาก dump ที่ทำก่อน migrate
--   pg_restore --clean --if-exists -d "<connection>" backups/pre-profiles-2a1-<timestamp>.dump
