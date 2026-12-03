-- ============================================================================
-- DIVAPARADISES — Phase 3A: Inventory Foundation (UP)
-- ----------------------------------------------------------------------------
-- สถานะ: ⏳ ยังไม่ apply — รอผล Dry Run + อนุมัติ
-- อนุมัติแล้ว: D1–D9 (2026-12-04) + เพิ่มคอลัมน์ icon_url, sort_order ใน item_definitions
--   D1 Inventory = คลังไอเทมของผู้ใช้ (ของขวัญ/แบดจ์/ของสะสม)
--   D2 stack model (1 แถว = 1 user × 1 item + quantity)
--   D3 ledger แยกตาราง inventory_events (immutable)
--   D4 anon อ่านแคตตาล็อกไม่ได้ (authenticated เท่านั้น)
--   D5 มี equip + จำกัด 1 ชิ้น/หมวด (auto-unequip ตัวเก่า)
--   D6 validation ใช้ zod (ชั้นแอป)
--   D7 data access: src/lib/supabase/inventory.ts
--   D8 ไม่เพิ่มโมเดลใน Prisma
--   D9 รูปไอเทมใช้ public/gifts/*.jpg ก่อน (ยังไม่เปิด bucket ใหม่)
--
-- ไฟล์นี้ "ไม่มี" begin/commit — ผู้เรียกต้องครอบ transaction เอง
--   apply : psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f <ไฟล์นี้>
--   dryrun: psql "$URL" -v ON_ERROR_STOP=1 -f dryrun.sql   (begin ... rollback)
-- การพึ่งพา: Phase 2B (public.current_role_level) · auth.users (Supabase)
-- ============================================================================

-- 0) Preflight ---------------------------------------------------------------
do $preflight$
begin
  if to_regclass('auth.users') is null then
    raise exception 'PRECHECK_FAILED: ไม่พบตาราง auth.users (ไฟล์นี้ต้องรันบน Supabase)';
  end if;

  if to_regprocedure('public.current_role_level()') is null then
    raise exception 'PRECHECK_FAILED: ไม่พบ public.current_role_level() — ต้อง apply Phase 2B ก่อน';
  end if;
end;
$preflight$;

-- 1) item_definitions — แคตตาล็อกไอเทม (reference data) ----------------------
create table if not exists public.item_definitions (
  id           uuid primary key default gen_random_uuid(),
  code         text        not null,
  name         text        not null,
  description  text,
  category     text        not null,
  rarity       text        not null default 'common',
  image_url    text,
  icon_url     text,
  sort_order   integer     not null default 0,
  stackable    boolean     not null default true,
  max_stack    integer,
  tradable     boolean     not null default false,
  usable       boolean     not null default false,
  is_active    boolean     not null default true,
  metadata     jsonb       not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint item_definitions_code_key unique (code),
  constraint item_definitions_code_format check (code ~ '^[a-z0-9_]{3,60}$'),
  constraint item_definitions_name_len check (char_length(name) between 1 and 100),

  -- A2 (อนุมัติ 2026-12-04): 9 หมวดตาม canon alignment
  -- World Assets (housing/land/furniture/pet/farming) แยกโดเมน — ไม่อยู่ใน inventory
  -- currency → Wallet · special → ใช้ rarity + metadata แทน
  constraint item_definitions_category_check
    check (category in (
      'gift',
      'badge',
      'collectible',
      'consumable',
      'novel',
      'music',
      'title',
      'ticket',
      'avatar'
    )),
  constraint item_definitions_rarity_check
    check (rarity in ('common', 'rare', 'epic', 'legendary')),
  constraint item_definitions_max_stack_check check (max_stack is null or max_stack > 0),
  constraint item_definitions_sort_order_check check (sort_order >= 0),
  constraint item_definitions_icon_url_len check (icon_url is null or char_length(icon_url) <= 500),
  constraint item_definitions_image_url_len check (image_url is null or char_length(image_url) <= 500)
);

comment on table  public.item_definitions is 'แคตตาล็อกไอเทม (reference data) — เขียนได้เฉพาะ service_role/staff ผ่าน RPC';
comment on column public.item_definitions.icon_url   is 'ไอคอนขนาดเล็ก (path public/ หรือ Storage URL)';
comment on column public.item_definitions.sort_order is 'ลำดับแสดงผลในคลัง (น้อย→มาก)';

create index if not exists item_definitions_category_idx
  on public.item_definitions (category, is_active, sort_order);
create index if not exists item_definitions_active_idx
  on public.item_definitions (is_active);

-- 2) inventory_items — การเป็นเจ้าของ (1 แถว = 1 user × 1 item) ----------------
create table if not exists public.inventory_items (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid        not null references auth.users (id) on delete cascade,
  item_id     uuid        not null references public.item_definitions (id) on delete restrict,
  quantity    integer     not null default 1,
  is_equipped boolean     not null default false,
  acquired_at timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint inventory_items_user_item_key unique (user_id, item_id),
  constraint inventory_items_quantity_check check (quantity > 0)
);

comment on table public.inventory_items is 'ไอเทมที่ผู้ใช้เป็นเจ้าของ — เขียนได้เฉพาะผ่าน RPC (inventory_grant/consume/revoke/equip)';

create index if not exists inventory_items_user_idx on public.inventory_items (user_id);
create index if not exists inventory_items_item_idx on public.inventory_items (item_id);
create index if not exists inventory_items_equipped_idx
  on public.inventory_items (user_id) where is_equipped;

-- 3) inventory_events — ledger (append-only, immutable) ----------------------
create table if not exists public.inventory_events (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid        not null references auth.users (id) on delete cascade,
  item_id        uuid        not null references public.item_definitions (id) on delete restrict,
  delta          integer     not null,
  reason         text        not null,
  reference_type text,
  reference_id   uuid,
  actor_id       uuid        references auth.users (id) on delete set null,
  metadata       jsonb       not null default '{}'::jsonb,
  created_at     timestamptz not null default now(),
  constraint inventory_events_delta_check check (delta <> 0),
  constraint inventory_events_reason_check
    check (reason in ('grant', 'purchase', 'consume', 'reward', 'admin_adjust', 'refund')),
  constraint inventory_events_ref_type_len check (reference_type is null or char_length(reference_type) <= 50),

  -- metadata convention (A1): business keys = source | event | campaign | zone | reason
  --                            system keys   = qty_before | qty_after (เติมโดย RPC เท่านั้น)
  constraint inventory_events_metadata_object
    check (jsonb_typeof(metadata) = 'object'),
  constraint inventory_events_metadata_keys
    check (
      (metadata - 'source' - 'event' - 'campaign' - 'zone' - 'reason'
                - 'qty_before' - 'qty_after') = '{}'::jsonb
    ),
  constraint inventory_events_metadata_types
    check (
      (jsonb_typeof(metadata -> 'source')   is null or jsonb_typeof(metadata -> 'source')   = 'string')
      and (jsonb_typeof(metadata -> 'event')    is null or jsonb_typeof(metadata -> 'event')    = 'string')
      and (jsonb_typeof(metadata -> 'campaign') is null or jsonb_typeof(metadata -> 'campaign') = 'string')
      and (jsonb_typeof(metadata -> 'zone')     is null or jsonb_typeof(metadata -> 'zone')     = 'string')
      and (jsonb_typeof(metadata -> 'reason')   is null or jsonb_typeof(metadata -> 'reason')   = 'string')
      and (jsonb_typeof(metadata -> 'qty_before') is null or jsonb_typeof(metadata -> 'qty_before') = 'number')
      and (jsonb_typeof(metadata -> 'qty_after')  is null or jsonb_typeof(metadata -> 'qty_after')  = 'number')
    ),
  constraint inventory_events_metadata_len
    check (
      coalesce(char_length(metadata ->> 'source'), 0)   <= 50
      and coalesce(char_length(metadata ->> 'event'), 0)    <= 80
      and coalesce(char_length(metadata ->> 'campaign'), 0) <= 80
      and coalesce(char_length(metadata ->> 'zone'), 0)     <= 40
      and coalesce(char_length(metadata ->> 'reason'), 0)   <= 200
      and pg_column_size(metadata) <= 4096
    )
);

comment on table public.inventory_events is 'ledger การได้/เสียไอเทม (append-only) — ห้าม update/delete';

create index if not exists inventory_events_user_created_idx
  on public.inventory_events (user_id, created_at desc);
create index if not exists inventory_events_item_idx
  on public.inventory_events (item_id);
create index if not exists inventory_events_reason_idx
  on public.inventory_events (reason);

-- 4) Trigger: updated_at -----------------------------------------------------
create or replace function public.inventory_touch_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $fn$
begin
  new.updated_at := now();
  return new;
end;
$fn$;

drop trigger if exists item_definitions_touch_updated_at on public.item_definitions;
create trigger item_definitions_touch_updated_at
  before update on public.item_definitions
  for each row execute function public.inventory_touch_updated_at();

drop trigger if exists inventory_items_touch_updated_at on public.inventory_items;
create trigger inventory_items_touch_updated_at
  before update on public.inventory_items
  for each row execute function public.inventory_touch_updated_at();

-- 5) Helper: อ่านจำนวนคงเหลือ (ใช้ภายใน RPC เท่านั้น — revoke จาก client) ------
create or replace function public.inventory_quantity(p_user uuid, p_item uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $fn$
  select coalesce(
    (select ii.quantity
       from public.inventory_items ii
      where ii.user_id = p_user
        and ii.item_id = p_item),
    0
  );
$fn$;

-- 6) RPC: inventory_grant (staff เท่านั้น) ------------------------------------
--    A1: เพิ่ม p_metadata (convention: source | event | campaign | zone | reason)
drop function if exists public.inventory_grant(uuid, text, integer, text, text, uuid);  -- legacy signature (pre-A1)

create or replace function public.inventory_grant(
  p_user      uuid,
  p_item_code text,
  p_qty       integer default 1,
  p_reason    text    default 'grant',
  p_ref_type  text    default null,
  p_ref_id    uuid    default null,
  p_metadata  jsonb   default '{}'::jsonb
)
returns public.inventory_items
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_item       public.item_definitions;
  v_row        public.inventory_items;
  v_actor      uuid := auth.uid();
  v_level      integer;
  v_metadata   jsonb;
  v_qty_before integer := 0;
begin
  v_level := public.current_role_level();

  if v_level < 90 then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if p_user is null then
    raise exception 'USER_REQUIRED' using errcode = '22023';
  end if;

  if p_qty is null or p_qty <= 0 then
    raise exception 'INVALID_QUANTITY' using errcode = '22023';
  end if;

  if p_reason not in ('grant', 'reward', 'purchase', 'refund', 'admin_adjust') then
    raise exception 'INVALID_REASON: %', p_reason using errcode = '22023';
  end if;

  -- A1: ตรวจ metadata convention ก่อนแตะข้อมูล
  v_metadata := coalesce(p_metadata, '{}'::jsonb);

  if jsonb_typeof(v_metadata) <> 'object' then
    raise exception 'INVALID_METADATA' using errcode = '22023';
  end if;

  if (v_metadata - 'source' - 'event' - 'campaign' - 'zone' - 'reason') <> '{}'::jsonb then
    raise exception 'INVALID_METADATA_KEYS: อนุญาตเฉพาะ source,event,campaign,zone,reason'
      using errcode = '22023';
  end if;

  select * into v_item from public.item_definitions where code = p_item_code;

  if v_item.id is null then
    raise exception 'UNKNOWN_ITEM: %', p_item_code using errcode = '22023';
  end if;

  if not v_item.is_active then
    raise exception 'ITEM_INACTIVE: %', p_item_code using errcode = '22023';
  end if;

  if not coalesce(v_item.stackable, true) then
    raise exception 'ITEM_NOT_STACKABLE: %', p_item_code using errcode = '22023';
  end if;

  -- lock แถวเดิม (ถ้ามี) เพื่อกันแข่งกันเพิ่มพร้อมกัน
  select * into v_row
    from public.inventory_items
   where user_id = p_user
     and item_id = v_item.id
     for update;

  v_qty_before := coalesce(v_row.quantity, 0);

  if v_row.id is null then
    if v_item.max_stack is not null and p_qty > v_item.max_stack then
      raise exception 'MAX_STACK_EXCEEDED: % (max %)', p_item_code, v_item.max_stack
        using errcode = '22023';
    end if;

    insert into public.inventory_items (user_id, item_id, quantity)
    values (p_user, v_item.id, p_qty)
    returning * into v_row;
  else
    if v_item.max_stack is not null and v_row.quantity + p_qty > v_item.max_stack then
      raise exception 'MAX_STACK_EXCEEDED: % (max %)', p_item_code, v_item.max_stack
        using errcode = '22023';
    end if;

    update public.inventory_items
       set quantity = quantity + p_qty
     where id = v_row.id
    returning * into v_row;
  end if;

  insert into public.inventory_events
    (user_id, item_id, delta, reason, reference_type, reference_id, actor_id, metadata)
  values (
    p_user, v_item.id, p_qty, p_reason, p_ref_type, p_ref_id, v_actor,
    v_metadata || jsonb_build_object('qty_before', v_qty_before, 'qty_after', v_row.quantity)
  );

  return v_row;
end;
$fn$;

-- 7) RPC: inventory_consume (เจ้าของใช้ของตัวเอง) -----------------------------
--    A1: เพิ่ม p_metadata (convention: source | event | campaign | zone | reason)
drop function if exists public.inventory_consume(text, integer);  -- legacy signature (pre-A1)

create or replace function public.inventory_consume(
  p_item_code text,
  p_qty       integer default 1,
  p_metadata  jsonb   default '{}'::jsonb
)
returns public.inventory_items
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_uid        uuid := auth.uid();
  v_item       public.item_definitions;
  v_row        public.inventory_items;
  v_metadata   jsonb;
  v_qty_before integer := 0;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED' using errcode = '28000';
  end if;

  if p_qty is null or p_qty <= 0 then
    raise exception 'INVALID_QUANTITY' using errcode = '22023';
  end if;

  select * into v_item from public.item_definitions where code = p_item_code;

  if v_item.id is null then
    raise exception 'UNKNOWN_ITEM: %', p_item_code using errcode = '22023';
  end if;

  if not v_item.is_active then
    raise exception 'ITEM_INACTIVE: %', p_item_code using errcode = '22023';
  end if;

  if not coalesce(v_item.usable, false) then
    raise exception 'ITEM_NOT_USABLE: %', p_item_code using errcode = '22023';
  end if;

  -- A1: metadata convention
  v_metadata := coalesce(p_metadata, '{}'::jsonb);

  if jsonb_typeof(v_metadata) <> 'object' then
    raise exception 'INVALID_METADATA' using errcode = '22023';
  end if;

  if (v_metadata - 'source' - 'event' - 'campaign' - 'zone' - 'reason') <> '{}'::jsonb then
    raise exception 'INVALID_METADATA_KEYS: อนุญาตเฉพาะ source,event,campaign,zone,reason'
      using errcode = '22023';
  end if;

  select * into v_row
    from public.inventory_items
   where user_id = v_uid
     and item_id = v_item.id
     for update;

  if v_row.id is null then
    raise exception 'ITEM_NOT_OWNED: %', p_item_code using errcode = '22023';
  end if;

  if v_row.quantity < p_qty then
    raise exception 'INSUFFICIENT_QUANTITY: %', p_item_code using errcode = '22023';
  end if;

  v_qty_before := v_row.quantity;

  if v_row.quantity = p_qty then
    delete from public.inventory_items where id = v_row.id;
    v_row.quantity := 0;
  else
    update public.inventory_items
       set quantity = quantity - p_qty
     where id = v_row.id
    returning * into v_row;
  end if;

  insert into public.inventory_events
    (user_id, item_id, delta, reason, actor_id, metadata)
  values (
    v_uid, v_item.id, -p_qty, 'consume', v_uid,
    v_metadata || jsonb_build_object('qty_before', v_qty_before, 'qty_after', v_row.quantity)
  );

  return v_row;
end;
$fn$;

-- 8) RPC: inventory_set_equipped (1 ชิ้น/หมวด — auto-unequip ตัวเก่า) ---------
create or replace function public.inventory_set_equipped(
  p_item_code  text,
  p_equipped   boolean default true
)
returns public.inventory_items
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_uid  uuid := auth.uid();
  v_item public.item_definitions;
  v_row  public.inventory_items;
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED' using errcode = '28000';
  end if;

  select * into v_item from public.item_definitions where code = p_item_code;

  if v_item.id is null then
    raise exception 'UNKNOWN_ITEM: %', p_item_code using errcode = '22023';
  end if;

  select * into v_row
    from public.inventory_items
   where user_id = v_uid
     and item_id = v_item.id
     for update;

  if v_row.id is null then
    raise exception 'ITEM_NOT_OWNED: %', p_item_code using errcode = '22023';
  end if;

  if p_equipped then
    -- ถอดชิ้นอื่นในหมวดเดียวกันก่อน (1 ชิ้น/หมวด)
    update public.inventory_items ii
       set is_equipped = false
     where ii.user_id = v_uid
       and ii.is_equipped
       and ii.id <> v_row.id
       and ii.item_id in (
         select d.id from public.item_definitions d where d.category = v_item.category
       );
  end if;

  update public.inventory_items
     set is_equipped = coalesce(p_equipped, false)
   where id = v_row.id
  returning * into v_row;

  return v_row;
end;
$fn$;

-- 9) RPC: inventory_revoke (staff ตัดของ/คืนของ) ------------------------------
--    A1: เพิ่ม p_metadata (convention: source | event | campaign | zone | reason)
drop function if exists public.inventory_revoke(uuid, text, integer, text);  -- legacy signature (pre-A1)

create or replace function public.inventory_revoke(
  p_user      uuid,
  p_item_code text,
  p_qty       integer default 1,
  p_reason    text    default 'admin_adjust',
  p_metadata  jsonb   default '{}'::jsonb
)
returns public.inventory_items
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_item       public.item_definitions;
  v_row        public.inventory_items;
  v_actor      uuid := auth.uid();
  v_level      integer;
  v_metadata   jsonb;
  v_qty_before integer := 0;
begin
  v_level := public.current_role_level();

  if v_level < 90 then
    raise exception 'FORBIDDEN' using errcode = '42501';
  end if;

  if p_user is null then
    raise exception 'USER_REQUIRED' using errcode = '22023';
  end if;

  if p_qty is null or p_qty <= 0 then
    raise exception 'INVALID_QUANTITY' using errcode = '22023';
  end if;

  if p_reason not in ('admin_adjust', 'refund', 'consume') then
    raise exception 'INVALID_REASON: %', p_reason using errcode = '22023';
  end if;

  -- A1: metadata convention
  v_metadata := coalesce(p_metadata, '{}'::jsonb);

  if jsonb_typeof(v_metadata) <> 'object' then
    raise exception 'INVALID_METADATA' using errcode = '22023';
  end if;

  if (v_metadata - 'source' - 'event' - 'campaign' - 'zone' - 'reason') <> '{}'::jsonb then
    raise exception 'INVALID_METADATA_KEYS: อนุญาตเฉพาะ source,event,campaign,zone,reason'
      using errcode = '22023';
  end if;

  select * into v_item from public.item_definitions where code = p_item_code;

  if v_item.id is null then
    raise exception 'UNKNOWN_ITEM: %', p_item_code using errcode = '22023';
  end if;

  select * into v_row
    from public.inventory_items
   where user_id = p_user
     and item_id = v_item.id
     for update;

  if v_row.id is null then
    raise exception 'ITEM_NOT_OWNED: %', p_item_code using errcode = '22023';
  end if;

  if v_row.quantity < p_qty then
    raise exception 'INSUFFICIENT_QUANTITY: %', p_item_code using errcode = '22023';
  end if;

  v_qty_before := v_row.quantity;

  if v_row.quantity = p_qty then
    delete from public.inventory_items where id = v_row.id;
    v_row.quantity := 0;
  else
    update public.inventory_items
       set quantity = quantity - p_qty
     where id = v_row.id
    returning * into v_row;
  end if;

  insert into public.inventory_events
    (user_id, item_id, delta, reason, actor_id, metadata)
  values (
    p_user, v_item.id, -p_qty, p_reason, v_actor,
    v_metadata || jsonb_build_object('qty_before', v_qty_before, 'qty_after', v_row.quantity)
  );

  return v_row;
end;
$fn$;

-- 10) RLS: เปิด + policy อ่านอย่างเดียว --------------------------------------
alter table public.item_definitions  enable row level security;
alter table public.inventory_items   enable row level security;
alter table public.inventory_events  enable row level security;

drop policy if exists item_definitions_read_active on public.item_definitions;
create policy item_definitions_read_active
  on public.item_definitions
  for select
  to authenticated
  using (is_active = true);

drop policy if exists inventory_items_read_own on public.inventory_items;
create policy inventory_items_read_own
  on public.inventory_items
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists inventory_events_read_own on public.inventory_events;
create policy inventory_events_read_own
  on public.inventory_events
  for select
  to authenticated
  using (user_id = auth.uid());

-- 11) Grants: least privilege (ปิด anon + ปิด write ตรงบนตาราง) ---------------
revoke all on public.item_definitions  from anon, authenticated;
revoke all on public.inventory_items   from anon, authenticated;
revoke all on public.inventory_events  from anon, authenticated;

grant select on public.item_definitions to authenticated;
grant select on public.inventory_items  to authenticated;
grant select on public.inventory_events to authenticated;

-- helper ห้ามเรียกจาก client
revoke all on function public.inventory_quantity(uuid, uuid) from public, anon, authenticated;

-- trigger function ไม่ควรเรียกตรงจาก client (กัน PUBLIC ที่ติดมาโดย default)
revoke all on function public.inventory_touch_updated_at() from public, anon, authenticated;

-- RPC ที่ client เรียกได้ (ตรวจสิทธิ์ภายในฟังก์ชันอีกชั้น)
-- A1: signature เปลี่ยน (เพิ่ม jsonb) → ต้อง revoke/grant ใหม่ทั้งชุด
revoke all on function public.inventory_grant(uuid, text, integer, text, text, uuid, jsonb) from public, anon;
revoke all on function public.inventory_consume(text, integer, jsonb)                      from public, anon;
revoke all on function public.inventory_set_equipped(text, boolean)                        from public, anon;
revoke all on function public.inventory_revoke(uuid, text, integer, text, jsonb)           from public, anon;

grant execute on function public.inventory_grant(uuid, text, integer, text, text, uuid, jsonb) to authenticated;
grant execute on function public.inventory_consume(text, integer, jsonb)                       to authenticated;
grant execute on function public.inventory_set_equipped(text, boolean)                         to authenticated;
grant execute on function public.inventory_revoke(uuid, text, integer, text, jsonb)            to authenticated;

-- 12) Seed (A5): 20 รายการ — Gifts 9 · Badges 3 · Collectibles 5 · Consumables 3
--     asset จริงจาก public/gifts|badge|coin|item · 1 รายการรอ art (image_url = null)
insert into public.item_definitions
  (code, name, description, category, rarity, image_url, icon_url, sort_order, stackable, max_stack, tradable, usable, is_active, metadata)
values
  ('gift_crown',  'Crown',  'มงกุฎแห่งรุ่งอรุณ — ของขวัญระดับสูงสุด',      'gift', 'legendary', '/gifts/crown-3d.jpg',  '/gifts/crown-3d.jpg',  10, true, null, false, false, true, '{"asset":"gifts/crown-3d.jpg"}'::jsonb),
  ('gift_dragon', 'Dragon', 'มังกรผู้พิทักษ์ — พลังแห่งเปลวไฟ',            'gift', 'epic',      '/gifts/dragon-3d.jpg', '/gifts/dragon-3d.jpg', 20, true, null, false, false, true, '{"asset":"gifts/dragon-3d.jpg"}'::jsonb),
  ('gift_fairy',  'Fairy',  'นางฟ้าน้อย — แสงนำทางยามราตรี',               'gift', 'rare',      '/gifts/fairy-3d.jpg',  '/gifts/fairy-3d.jpg',  30, true, null, false, false, true, '{"asset":"gifts/fairy-3d.jpg"}'::jsonb),
  ('gift_flower', 'Flower', 'ดอกไม้แห่งคำอวยพร',                           'gift', 'common',    '/gifts/flower-3d.jpg', '/gifts/flower-3d.jpg', 40, true, null, false, false, true, '{"asset":"gifts/flower-3d.jpg"}'::jsonb),
  ('gift_heart',  'Heart',  'หัวใจดวงน้อย — ส่งต่อความรู้สึกดี',            'gift', 'common',    '/gifts/heart-3d.jpg',  '/gifts/heart-3d.jpg',  50, true, null, false, false, true, '{"asset":"gifts/heart-3d.jpg"}'::jsonb),
  ('gift_star',   'Star',   'ดาวนำโชค — ประกายแห่งความหวัง',               'gift', 'rare',      '/gifts/star-3d.jpg',   '/gifts/star-3d.jpg',   60, true, null, false, false, true, '{"asset":"gifts/star-3d.jpg"}'::jsonb),
  ('gift_birthday', 'Birthday Gift', 'ของขวัญวันเกิด — อวยพรในวันพิเศษ',        'gift', 'rare',      '/gifts/Birthday_Gift.jpg', '/gifts/Birthday_Gift.jpg',  70, true, null, false, false, true, '{"asset":"gifts/Birthday_Gift.jpg","source":"event"}'::jsonb),
  ('gift_founder',  'Founder Gift',  'ของขวัญผู้ร่วมก่อตั้ง Divaparadises',        'gift', 'legendary', '/gifts/FOUNDER_GIFT.jpg', '/gifts/FOUNDER_GIFT.jpg',   80, true, null, false, false, true, '{"asset":"gifts/FOUNDER_GIFT.jpg","source":"event"}'::jsonb),
  ('gift_welcome',  'Welcome Gift',  'ของขวัญต้อนรับสมาชิกใหม่',                  'gift', 'common',    '/gifts/Welcome-gift.jpg', '/gifts/Welcome-gift.jpg',   90, true, null, false, false, true, '{"asset":"gifts/Welcome-gift.jpg","source":"onboarding"}'::jsonb),
  ('badge_owner',   'Owner',         'แบดจ์เจ้าของแพลตฟอร์ม',                    'badge', 'legendary', '/badge/owner-badge.jpg', '/badge/owner-badge.jpg',   100, true, 1, false, false, true, '{"source":"system","accent":"gold"}'::jsonb),
  ('badge_verified','Verified',      'แบดจ์ยืนยันตัวตน',                          'badge', 'epic',      '/badge/VERIFIED_BADGE.jpg', '/badge/VERIFIED_BADGE.jpg', 110, true, 1, false, false, true, '{"source":"system","accent":"iri-rose"}'::jsonb),
  ('badge_early_member', 'Early Member', 'แบดจ์สมาชิกรุ่นแรก',                    'badge', 'rare',      '/badge/EARLY_MEMBER_BADGE.jpg', '/badge/EARLY_MEMBER_BADGE.jpg', 120, true, 1, false, false, true, '{"source":"event","accent":"iri-orchid"}'::jsonb),
  ('collectible_founder_coin', 'Founder Coin', 'เหรียญที่ระลึกผู้ก่อตั้ง',         'collectible', 'legendary', '/coin/FOUNDER_COIN.jpg', '/coin/FOUNDER_COIN.jpg', 200, true, null, false, false, true, '{"asset":"coin/FOUNDER_COIN.jpg","source":"event"}'::jsonb),
  ('collectible_divine_crystal', 'Divine Crystal', 'คริสตัลศักดิ์สิทธิ์',         'collectible', 'epic',    '/item/DIVINE_CRYSTAL.jpg', '/item/DIVINE_CRYSTAL.jpg', 210, true, null, false, false, true, '{"asset":"item/DIVINE_CRYSTAL.jpg","source":"event"}'::jsonb),
  ('collectible_scene_dragon', 'Dragon Scene', 'ภาพฉากมังกร',                    'collectible', 'rare',    '/gifts/scene-01.jpg', '/gifts/scene-01.jpg', 220, true, null, false, false, true, '{"asset":"gifts/scene-01.jpg","series":"scene-set-01"}'::jsonb),
  ('collectible_scene_temple', 'Temple Scene', 'ภาพฉากวัด',                       'collectible', 'rare',    '/gifts/scene-02.jpg', '/gifts/scene-02.jpg', 230, true, null, false, false, true, '{"asset":"gifts/scene-02.jpg","series":"scene-set-01"}'::jsonb),
  ('collectible_scene_forest', 'Forest Scene', 'ภาพฉากป่า',                       'collectible', 'rare',    '/gifts/scene-03.jpg', '/gifts/scene-03.jpg', 240, true, null, false, false, true, '{"asset":"gifts/scene-03.jpg","series":"scene-set-01"}'::jsonb),
  ('consumable_energy_potion', 'Energy Potion', 'โพชั่นพลังงาน — ใช้แล้วได้พลังงาน', 'consumable', 'common', '/item/POTION/ENERGY_POTION.jpg', '/item/POTION/ENERGY_POTION.jpg', 500, true, 99, false, true, true, '{"asset":"item/POTION/ENERGY_POTION.jpg","effect":"energy"}'::jsonb),
  ('consumable_exp_potion', 'EXP Potion', 'โพชั่นประสบการณ์ — ใช้แล้วได้ EXP',      'consumable', 'common', '/item/POTION/EXP_POTION.jpg', '/item/POTION/EXP_POTION.jpg', 510, true, 99, false, true, true, '{"asset":"item/POTION/EXP_POTION.jpg","effect":"exp"}'::jsonb),
  ('consumable_founder_blessing', 'Founder Blessing', 'พรผู้ก่อตั้ง — ของหายาก (รอ art)', 'consumable', 'epic', null, null, 520, true, 1, false, true, true, '{"source":"event","effect":"blessing"}'::jsonb)
on conflict (code) do update
  set name        = excluded.name,
      description = excluded.description,
      category    = excluded.category,
      rarity      = excluded.rarity,
      image_url   = excluded.image_url,
      icon_url    = excluded.icon_url,
      sort_order  = excluded.sort_order,
      stackable   = excluded.stackable,
      max_stack   = excluded.max_stack,
      tradable    = excluded.tradable,
      usable      = excluded.usable,
      is_active   = excluded.is_active,
      metadata    = excluded.metadata,
      updated_at  = now();

-- 13) ตรวจหลัง apply (รันมือ — ไม่รันอัตโนมัติในไฟล์นี้) ---------------------
--   select code, name, rarity, sort_order, is_active from public.item_definitions order by sort_order;
--   select relname, relrowsecurity from pg_class c join pg_namespace n on n.oid=c.relnamespace
--     where n.nspname='public' and c.relname in ('item_definitions','inventory_items','inventory_events');
--   select tablename, policyname, cmd, roles::text from pg_policies
--     where schemaname='public' and tablename like any (array['item%','inventory%']);
--   select grantee, table_name, string_agg(privilege_type, ',') from information_schema.role_table_grants
--     where table_schema='public' and table_name like any (array['item%','inventory%'])
--     group by 1,2 order by 2,1;   -- ต้องไม่มี anon
-- ============================================================================
-- END OF FILE — Phase 3A UP
-- ============================================================================





