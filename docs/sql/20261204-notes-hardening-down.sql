-- ============================================================================
-- DIVAPARADISES — Notes Security Hardening (DOWN / ROLLBACK) — A4
-- ----------------------------------------------------------------------------
-- ⚠️ คืนสิทธิ์แบบ "สภาพเดิม" (กว้าง) — ไม่ใช่ค่าที่ปลอดภัย
--    ใช้เฉพาะกรณีจำเป็นจริง (มีฟีเจอร์ใหม่ที่พึ่งสิทธิ์เขียนของ notes จาก client)
-- ไฟล์นี้ไม่มี begin/commit — ผู้เรียกต้องครอบ transaction เอง
-- ============================================================================

-- 1) คืนสิทธิ์ทั้งหมดให้ client roles (กลับสู่ default ของ Supabase) -----------
grant all on public.notes to anon, authenticated;

-- 2) ตรวจหลัง rollback (รันมือ) ----------------------------------------------
--   select grantee, string_agg(privilege_type, ',' order by privilege_type) as privs
--     from information_schema.role_table_grants
--    where table_schema = 'public' and table_name = 'notes'
--    group by 1 order by 1;
--   -- anon/authenticated ต้องกลับมามี ALL (7 สิทธิ์)
-- ============================================================================
-- END OF FILE — notes hardening DOWN
-- ============================================================================
