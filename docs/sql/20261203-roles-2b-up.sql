-- ===========================================================================
-- DIVAPARADISES — Phase 2B: Roles & User Roles (UP)
-- ยังไม่ถูก apply · ใช้ review + dry run ก่อน
-- D1–D8 (อนุมัติแล้ว): ตารางแยก roles + user_roles · M2M · FK→auth.users ·
--                      ไม่ mirror JWT · trigger แยก · RPC only · owner bootstrap มือ · Prisma แยก
-- ===========================================================================
begin;

-- 1) ตาราง roles (reference data)
create table if not exists public.roles (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  label       text not null,
  level       integer not null unique check (level >= 0),
  is_staff    boolean not null default false,
  description text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- 2) seed 3 roles (idempotent)
insert into public.roles (code, label, level, is_staff, description) values
  ('owner',       'Owner',      100, true,  'เจ้าของแพลตฟอร์ม — สิทธิ์สูงสุด'),
  ('super_admin', 'SuperAdmin',  90, true,  'ผู้ดูแลระบบระดับสูง'),
  ('user',        'User',        10, false, 'ผู้ใช้ทั่วไป')
on conflict (code) do update
  set label = excluded.label,
      level = excluded.level,
      is_staff = excluded.is_staff,
      description = excluded.description,
      updated_at = now();

-- 3) ตาราง user_roles (M2M + audit)
create table if not exists public.user_roles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  role_id    uuid not null references public.roles(id) on delete restrict,
  granted_by uuid references auth.users(id) on delete set null,
  granted_at timestamptz not null default now(),
  constraint user_roles_user_role_key unique (user_id, role_id)
);

create index if not exists user_roles_user_id_idx on public.user_roles (user_id);
create index if not exists user_roles_role_id_idx on public.user_roles (role_id);

-- 4) Helper functions (อ่านสิทธิ์)
create or replace function public.current_role_level()
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(max(r.level), 0)
  from public.user_roles ur
  join public.roles r on r.id = ur.role_id
  where ur.user_id = auth.uid();
$$;

create or replace function public.has_role_level(min_level integer)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_role_level() >= min_level;
$$;

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select public.current_role_level() >= 100;
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select public.current_role_level() >= 90;
$$;

-- 5) Admin RPC — เขียนสิทธิ์ได้เฉพาะ staff (ปิด write ตรงบน user_roles)
create or replace function public.admin_set_user_role(target_user uuid, role_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_level integer;
  target_role  public.roles;
begin
  caller_level := public.current_role_level();

  if caller_level < 90 then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select * into target_role from public.roles where code = role_code;

  if target_role.id is null then
    raise exception 'UNKNOWN_ROLE: %', role_code using errcode = '22023';
  end if;

  -- super_admin มอบได้เฉพาะ role ที่ต่ำกว่าตนเอง · owner มอบได้ทุก role
  if caller_level < 100 and target_role.level >= caller_level then
    raise exception 'CANNOT_GRANT_EQUAL_OR_HIGHER' using errcode = '42501';
  end if;

  insert into public.user_roles (user_id, role_id, granted_by)
  values (target_user, target_role.id, auth.uid())
  on conflict (user_id, role_id) do nothing;
end;
$$;

create or replace function public.admin_revoke_user_role(target_user uuid, role_code text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  caller_level integer;
  target_role  public.roles;
  owner_count  integer;
begin
  caller_level := public.current_role_level();

  if caller_level < 90 then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  select * into target_role from public.roles where code = role_code;

  if target_role.id is null then
    raise exception 'UNKNOWN_ROLE: %', role_code using errcode = '22023';
  end if;

  -- ห้ามถอด role ที่สูงกว่าหรือเท่ากับตัวเอง (ยกเว้น owner)
  if caller_level < 100 and target_role.level >= caller_level then
    raise exception 'CANNOT_REVOKE_EQUAL_OR_HIGHER' using errcode = '42501';
  end if;

  -- ห้ามถอด owner คนสุดท้าย
  if target_role.code = 'owner' then
    select count(*) into owner_count
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where r.code = 'owner';

    if owner_count <= 1 then
      raise exception 'CANNOT_REVOKE_LAST_OWNER' using errcode = '42501';
    end if;
  end if;

  delete from public.user_roles ur
  using public.roles r
  where ur.role_id = r.id
    and ur.user_id = target_user
    and r.code = role_code;
end;
$$;

-- 6) RLS + Policies + Grants
alter table public.roles enable row level security;
alter table public.user_roles enable row level security;

drop policy if exists "roles readable by authenticated" on public.roles;
drop policy if exists "user_roles self or staff read" on public.user_roles;

create policy "roles readable by authenticated" on public.roles
  for select to authenticated using (true);

create policy "user_roles self or staff read" on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.has_role_level(90));

revoke all on public.roles from anon, authenticated;
grant select on public.roles to authenticated;

revoke all on public.user_roles from anon, authenticated;
grant select on public.user_roles to authenticated;

revoke execute on function public.current_role_level() from public, anon;
revoke execute on function public.has_role_level(integer) from public, anon;
revoke execute on function public.is_owner() from public, anon;
revoke execute on function public.is_staff() from public, anon;
revoke execute on function public.admin_set_user_role(uuid, text) from public, anon;
revoke execute on function public.admin_revoke_user_role(uuid, text) from public, anon;

grant execute on function public.current_role_level() to authenticated;
grant execute on function public.has_role_level(integer) to authenticated;
grant execute on function public.is_owner() to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.admin_set_user_role(uuid, text) to authenticated;
grant execute on function public.admin_revoke_user_role(uuid, text) to authenticated;

-- 7) Auto-assignment: ผู้ใช้ใหม่ได้ role `user` เมื่อ profile ถูกสร้าง
create or replace function public.on_profile_created_grant_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  user_role_id uuid;
begin
  select id into user_role_id from public.roles where code = 'user';

  if user_role_id is not null then
    insert into public.user_roles (user_id, role_id)
    values (new.id, user_role_id)
    on conflict (user_id, role_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists on_profile_created_grant_user on public.profiles;
create trigger on_profile_created_grant_user
  after insert on public.profiles
  for each row execute function public.on_profile_created_grant_user();

revoke execute on function public.on_profile_created_grant_user() from public, anon;

-- 8) Backfill: ผู้ใช้เดิมทุกคน → role `user` (idempotent)
insert into public.user_roles (user_id, role_id)
select u.id, r.id
from auth.users u
cross join public.roles r
where r.code = 'user'
on conflict (user_id, role_id) do nothing;

-- 9) OWNER BOOTSTRAP — ทำด้วยมือหลัง migration (ไม่รันอัตโนมัติ)
--    เหตุผล: ต้องระบุบัญชีเจ้าของจริง ไม่ควรเดาจากลำดับการสมัคร
--    ขั้นตอน: หา uuid ของบัญชี → รัน SQL ด้านล่าง (แทน <OWNER_UUID>)
--
--    select id, left(email,3)||'***' as email_prefix, created_at
--      from auth.users order by created_at;
--
--    insert into public.user_roles (user_id, role_id, granted_by)
--    select '<OWNER_UUID>'::uuid, r.id, null
--      from public.roles r where r.code = 'owner'
--    on conflict (user_id, role_id) do nothing;

commit;

