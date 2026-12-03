-- ============================================================================
-- DIVAPARADISES — Notes Security Hardening (UP) — A4
-- ----------------------------------------------------------------------------
-- สถานะ: ⏳ DRAFT — ยังไม่ apply · ยังไม่ commit (อนุมัติ A4 แล้ว แต่ยังไม่รัน)
-- เป้าหมาย: least privilege สำหรับ public.notes (อ่านอย่างเดียว)
--   ปัจจุบัน: anon/authenticated ได้ ALL (SELECT,INSERT,UPDATE,DELETE,TRUNCATE,
--             REFERENCES,TRIGGER) จาก default privileges ของ Supabase
--   ต้องการจริง: SELECT เท่านั้น (หน้า /notes อ่านอย่างเดียว)
-- หมายเหตุ:
--   - ไม่แตะ service_role (คง ALL สำหรับ server-side)
--   - ไม่แตะ policy เดิม `public can read notes` (SELECT only)
--   - ไม่มี begin/commit — ผู้เรียกต้องครอบ transaction เอง
--     psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f <ไฟล์นี้>
-- ============================================================================

-- 0) Preflight: ตารางต้องมีอยู่ ------------------------------------------------
do $preflight$
begin
  if to_regclass('public.notes') is null then
    raise exception 'PRECHECK_FAILED: ไม่พบตาราง public.notes';
  end if;
end;
$preflight$;

-- 1) ตัดสิทธิ์ทั้งหมดของ client roles แล้วคืนเฉพาะ SELECT ----------------------
revoke all on public.notes from anon, authenticated;
grant select on public.notes to anon, authenticated;

-- 2) ตรวจหลัง apply (รันมือ) ---------------------------------------------------
--   select grantee, string_agg(privilege_type, ',' order by privilege_type) as privs
--     from information_schema.role_table_grants
--    where table_schema = 'public' and table_name = 'notes'
--    group by 1 order by 1;
--   -- ต้องได้: anon=SELECT · authenticated=SELECT · service_role=ALL · postgres=ALL
--
--   select policyname, cmd, roles::text
--     from pg_policies
--    where schemaname = 'public' and tablename = 'notes';
--   -- ต้องคงเหลือ: public can read notes | SELECT | {anon}
-- ============================================================================
-- END OF FILE — notes hardening UP
-- ============================================================================
