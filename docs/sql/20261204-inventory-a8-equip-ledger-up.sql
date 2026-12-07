-- ============================================================================
-- DIVAPARADISES — A8: Equip/Unequip Ledger (UP)
-- ----------------------------------------------------------------------------
-- สถานะ: ⏳ DRAFT — ยังไม่ apply · ยังไม่ commit
-- อนุมัติแล้ว: D3C-1..D3C-9 + A8 (2026-12-04)
-- เป้าหมาย: ทุก mutation ของ inventory ต้องมี ledger (canon §2 P2 + §10)
--   เดิม: inventory_set_equipped ไม่เขียน ledger
--   ใหม่: เขียน ledger reason = 'equip' | 'unequip' โดย delta = 0
--         + metadata {source, event, qty_before, qty_after}
--         + auto-unequip ชิ้นเดิมในหมวดเดียวกัน → log reason 'unequip' (source=system)
--         + idempotent: ถ้าสถานะไม่เปลี่ยน → ไม่เขียน ledger
--
-- ผลกระทบ:
--   - CHECK 2 ตัว: inventory_events_delta_check / inventory_events_reason_check
--   - RPC 1 ตัว: public.inventory_set_equipped (signature เดิม ไม่เปลี่ยน)
--   - ไม่แตะตาราง/คอลัมน์/RLS/grants
-- ไฟล์นี้ไม่มี begin/commit — ผู้เรียกต้องครอบ transaction เอง
--   apply : psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f <ไฟล์นี้>
-- ============================================================================

-- 0) Preflight ---------------------------------------------------------------
do $preflight$
begin
  if to_regclass('public.inventory_events') is null then
    raise exception 'PRECHECK_FAILED: ไม่พบตาราง public.inventory_events (ต้อง apply 3A ก่อน)';
  end if;

  if to_regprocedure('public.inventory_set_equipped(text, boolean)') is null then
    raise exception 'PRECHECK_FAILED: ไม่พบ public.inventory_set_equipped(text, boolean)';
  end if;
end;
$preflight$;

-- 1) ผ่อน CHECK: อนุญาต delta = 0 เฉพาะ equip/unequip ------------------------
alter table public.inventory_events
  drop constraint if exists inventory_events_delta_check;

alter table public.inventory_events
  add constraint inventory_events_delta_check
  check (delta <> 0 or reason in ('equip', 'unequip'));

-- 2) ขยาย reason ที่อนุญาต ----------------------------------------------------
alter table public.inventory_events
  drop constraint if exists inventory_events_reason_check;

alter table public.inventory_events
  add constraint inventory_events_reason_check
  check (reason in (
    'grant', 'purchase', 'consume', 'reward',
    'admin_adjust', 'refund', 'equip', 'unequip'
  ));

-- 3) RPC: inventory_set_equipped v2 (เขียน ledger) ---------------------------
--    signature เดิม: (p_item_code text, p_equipped boolean default true)
--    - ไม่รับ p_metadata จาก client โดยเจตนา → ป้องกันการปลอม source
create or replace function public.inventory_set_equipped(
  p_item_code text,
  p_equipped  boolean default true
)
returns public.inventory_items
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_uid     uuid := auth.uid();
  v_item    public.item_definitions;
  v_row     public.inventory_items;
  v_target  boolean := coalesce(p_equipped, false);
begin
  if v_uid is null then
    raise exception 'NOT_AUTHENTICATED' using errcode = '28000';
  end if;

  select * into v_item from public.item_definitions where code = p_item_code;

  if v_item.id is null then
    raise exception 'UNKNOWN_ITEM: %', p_item_code using errcode = '22023';
  end if;

  if not v_item.is_active then
    raise exception 'ITEM_INACTIVE: %', p_item_code using errcode = '22023';
  end if;

  select * into v_row
    from public.inventory_items
   where user_id = v_uid
     and item_id = v_item.id
     for update;

  if v_row.id is null then
    raise exception 'ITEM_NOT_OWNED: %', p_item_code using errcode = '22023';
  end if;

  -- idempotent: สถานะไม่เปลี่ยน → ไม่เขียน ledger, ไม่แตะข้อมูล
  if v_row.is_equipped = v_target then
    return v_row;
  end if;

  if v_target then
    -- auto-unequip ชิ้นอื่นในหมวดเดียวกัน + log (source = system)
    with prev as (
      update public.inventory_items ii
         set is_equipped = false
       where ii.user_id = v_uid
         and ii.is_equipped
         and ii.id <> v_row.id
         and ii.item_id in (
           select d.id from public.item_definitions d where d.category = v_item.category
         )
      returning ii.item_id, ii.quantity
    )
    insert into public.inventory_events (user_id, item_id, delta, reason, actor_id, metadata)
    select v_uid,
           prev.item_id,
           0,
           'unequip',
           v_uid,
           jsonb_build_object(
             'source', 'system',
             'event', 'auto_unequip',
             'qty_before', prev.quantity,
             'qty_after', prev.quantity
           )
      from prev;
  end if;

  update public.inventory_items
     set is_equipped = v_target
   where id = v_row.id
  returning * into v_row;

  -- ledger ของไอเทมที่สั่งโดยตรง (source = user)
  insert into public.inventory_events (user_id, item_id, delta, reason, actor_id, metadata)
  values (
    v_uid,
    v_item.id,
    0,
    case when v_target then 'equip' else 'unequip' end,
    v_uid,
    jsonb_build_object(
      'source', 'user',
      'event', case when v_target then 'equip_item' else 'unequip_item' end,
      'qty_before', v_row.quantity,
      'qty_after', v_row.quantity
    )
  );

  return v_row;
end;
$fn$;

-- 4) ตรวจหลัง apply (รันมือ) --------------------------------------------------
--   select pg_get_constraintdef(oid) from pg_constraint
--    where conrelid='public.inventory_events'::regclass
--      and conname in ('inventory_events_delta_check','inventory_events_reason_check');
--   select proname, pg_get_function_identity_arguments(oid)
--     from pg_proc p join pg_namespace n on n.oid=p.pronamespace
--    where n.nspname='public' and proname='inventory_set_equipped';
--   select reason, delta, metadata from public.inventory_events
--    where reason in ('equip','unequip') order by created_at desc limit 10;
-- ============================================================================
-- END OF FILE — A8 UP
-- ============================================================================

