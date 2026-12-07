-- ============================================================================
-- DIVAPARADISES — A8: Equip/Unequip Ledger (DOWN / ROLLBACK)
-- ----------------------------------------------------------------------------
-- ⚠️ DESTRUCTIVE: ต้องลบ ledger ของ equip/unequip ก่อนคืน CHECK เดิม
--    (ถ้ามีแถว reason=equip/unequip หรือ delta=0 อยู่ การ add constraint จะล้มเหลว)
--    → ควร pg_dump ก่อนทุกครั้ง
-- คืนค่าเดิม:
--   1) delete ledger equip/unequip
--   2) delta_check = (delta <> 0)
--   3) reason_check = 6 ค่าเดิม
--   4) inventory_set_equipped เวอร์ชันเดิม (ไม่เขียน ledger)
-- ไฟล์นี้ไม่มี begin/commit — ผู้เรียกต้องครอบ transaction เอง
-- ============================================================================

-- 1) ลบ ledger ที่ไม่สามารถอยู่ใต้ CHECK เดิมได้ (DESTRUCTIVE) -----------------
delete from public.inventory_events
 where reason in ('equip', 'unequip')
    or delta = 0;

-- 2) คืน CHECK เดิม ----------------------------------------------------------
alter table public.inventory_events
  drop constraint if exists inventory_events_delta_check;

alter table public.inventory_events
  add constraint inventory_events_delta_check
  check (delta <> 0);

alter table public.inventory_events
  drop constraint if exists inventory_events_reason_check;

alter table public.inventory_events
  add constraint inventory_events_reason_check
  check (reason in ('grant', 'purchase', 'consume', 'reward', 'admin_adjust', 'refund'));

-- 3) คืน RPC เวอร์ชันเดิม (ไม่เขียน ledger) ----------------------------------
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

-- 4) ตรวจหลัง rollback (รันมือ) ----------------------------------------------
--   select pg_get_constraintdef(oid) from pg_constraint
--    where conrelid='public.inventory_events'::regclass
--      and conname in ('inventory_events_delta_check','inventory_events_reason_check');
--   select count(*) from public.inventory_events where reason in ('equip','unequip'); -- 0
-- ============================================================================
-- END OF FILE — A8 DOWN
-- ============================================================================
