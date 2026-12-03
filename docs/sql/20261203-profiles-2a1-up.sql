-- ===========================================================================
-- DIVAPARADISES — Phase 2A.1 Profiles Completion (UP)
-- ขอบเขต: 1) เพิ่มคอลัมน์ 2) backfill display_name 3) CHECK constraints
--         4) Security Hardening  —  *ไม่รวม* Storage buckets / upload (2A.2)
-- หลักการ: additive · ไม่ลบ/เปลี่ยนชื่อคอลัมน์เดิม · ไม่แก้ trigger
-- ===========================================================================
begin;

-- 1) เพิ่มคอลัมน์ใหม่
alter table public.profiles
  add column if not exists display_name text,
  add column if not exists cover_url text,
  add column if not exists date_of_birth date,
  add column if not exists date_of_birth_visibility text not null default 'private',
  add column if not exists level  integer not null default 1,
  add column if not exists exp    integer not null default 0,
  add column if not exists points integer not null default 0;

-- 2) Backfill display_name จาก account_name (คง account_name เดิมไว้)
update public.profiles
   set display_name = coalesce(nullif(btrim(account_name), ''), nullif(btrim(username), ''), 'User')
 where display_name is null;

-- 3) CHECK constraints (idempotent: drop-if-exists ก่อน add)
alter table public.profiles
  drop constraint if exists profiles_display_name_len,
  drop constraint if exists profiles_bio_len,
  drop constraint if exists profiles_username_format,
  drop constraint if exists profiles_dob_visibility,
  drop constraint if exists profiles_level_min,
  drop constraint if exists profiles_exp_nonneg,
  drop constraint if exists profiles_points_nonneg;

alter table public.profiles
  add constraint profiles_display_name_len
    check (display_name is null or char_length(display_name) between 1 and 100),
  add constraint profiles_bio_len
    check (bio is null or char_length(bio) <= 500),
  add constraint profiles_username_format
    check (username ~ '^[A-Za-z0-9_.]{3,30}$'),
  add constraint profiles_dob_visibility
    check (date_of_birth_visibility in ('public', 'private')),
  add constraint profiles_level_min     check (level >= 1),
  add constraint profiles_exp_nonneg    check (exp >= 0),
  add constraint profiles_points_nonneg check (points >= 0);

-- 4) SECURITY HARDENING
-- 4.1 ปิดสิทธิ์ระดับตารางที่ไม่จำเป็น (เหลือ SELECT ให้ authenticated เท่านั้น)
revoke insert, update, delete, truncate, references, trigger
  on public.profiles from anon, authenticated;
revoke select on public.profiles from anon;
grant select on public.profiles to authenticated;

-- 4.2 จำกัด UPDATE เฉพาะคอลัมน์ที่ผู้ใช้แก้ได้
--     level / exp / points / id / created_at / updated_at → เขียนไม่ได้
grant update (
  display_name, username, avatar_url, cover_url, bio,
  country, country_name, date_of_birth, date_of_birth_visibility,
  -- ช่วงเปลี่ยนผ่าน: API ปัจจุบันยังเขียน 2 คอลัมน์นี้ (ถอนเมื่อย้ายโค้ดครบ)
  account_name, avatar_initials
) on public.profiles to authenticated;

commit;
