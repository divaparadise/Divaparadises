-- ===========================================================================
-- DIVAPARADISES — Owner Bootstrap (รันครั้งเดียว)
-- บัญชีจริง: divaparadises@gmail.com
-- user_id:   2ba3f244-301a-468e-b09a-e47181cd2d68
-- วันที่:    2026-12-03
--
-- หมายเหตุ
-- - เป็น "ข้อมูล" ไม่ใช่ schema · ไม่แก้โครงสร้าง/trigger
-- - idempotent: on conflict (user_id, role_id) do nothing
-- - ผู้ใช้จะมี 2 role (owner 100 + user 10) → current_role_level() = 100
-- ===========================================================================
begin;

insert into public.user_roles (user_id, role_id, granted_by)
select '2ba3f244-301a-468e-b09a-e47181cd2d68'::uuid, r.id, null
  from public.roles r
 where r.code = 'owner'
on conflict (user_id, role_id) do nothing;

-- ตรวจผล
select u.id::text as user_id,
       u.email,
       string_agg(r.code, ',' order by r.level desc) as roles
  from auth.users u
  left join public.user_roles ur on ur.user_id = u.id
  left join public.roles r on r.id = ur.role_id
 where u.email = 'divaparadises@gmail.com'
 group by u.id, u.email;

commit;
