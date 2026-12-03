-- ===========================================================================
-- DIVAPARADISES — Phase 2B: Roles & User Roles (DOWN / Rollback)
-- ลำดับย้อนกลับ: trigger → trigger fn → admin RPC → helper fn → ตาราง
-- หมายเหตุ: การลบตารางจะทำให้ข้อมูลการมอบสิทธิ์หายทั้งหมด
-- ===========================================================================
begin;

-- 7) trigger + ฟังก์ชัน auto-assignment
drop trigger if exists on_profile_created_grant_user on public.profiles;
drop function if exists public.on_profile_created_grant_user();

-- 6) policies (ต้องลบก่อน function เพราะ policy อ้าง has_role_level)
drop policy if exists "user_roles self or staff read" on public.user_roles;
drop policy if exists "roles readable by authenticated" on public.roles;

-- 5) admin RPC
drop function if exists public.admin_revoke_user_role(uuid, text);
drop function if exists public.admin_set_user_role(uuid, text);

-- 4) helper functions (ต้องลบก่อนตาราง เพราะ language sql อ้างตาราง)
drop function if exists public.is_staff();
drop function if exists public.is_owner();
drop function if exists public.has_role_level(integer);
drop function if exists public.current_role_level();

-- 3) ตาราง user_roles
drop table if exists public.user_roles;

-- 1–2) ตาราง roles
drop table if exists public.roles;

commit;

-- ทางเลือกที่ปลอดภัยกว่า: restore จาก dump ก่อน migrate
--   pg_restore --clean --if-exists -d "<connection>" backups/pre-roles-<timestamp>.dump
