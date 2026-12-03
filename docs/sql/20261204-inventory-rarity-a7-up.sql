-- ============================================================================
-- DIVAPARADISES — A7: Rarity Alignment กับ Canon V1.1 (UP)
-- ----------------------------------------------------------------------------
-- สถานะ: ⏳ DRAFT — ยังไม่ apply (รออนุมัติ)
-- ที่มา: docs/WORLD_AND_INVENTORY_FOUNDATION_CANON_V1_1.md §14 Item Rarity System
--   Canon (7 ระดับ): common · uncommon · rare · epic · legendary · mythic · divine
--   ที่ apply ไว้ (3A): common · rare · epic · legendary  (4 ระดับ)  <-- ไม่ครบ canon
-- ผลกระทบ: ไม่มีข้อมูลเดิมเสียหาย (seed 20 ใช้เฉพาะ 4 ค่าแรก) · ไม่แตะ RPC/RLS
-- ไฟล์นี้ไม่มี begin/commit — ผู้เรียกต้องครอบ transaction เอง
--   psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f <ไฟล์นี้>
-- ============================================================================

alter table public.item_definitions
  drop constraint if exists item_definitions_rarity_check;

alter table public.item_definitions
  add constraint item_definitions_rarity_check
  check (rarity in (
    'common',
    'uncommon',
    'rare',
    'epic',
    'legendary',
    'mythic',
    'divine'
  ));

-- ตรวจหลัง apply
--   select pg_get_constraintdef(oid) from pg_constraint
--    where conrelid='public.item_definitions'::regclass and conname='item_definitions_rarity_check';
--   select rarity, count(*) from public.item_definitions group by 1 order by 1;
-- ============================================================================
-- END OF FILE — A7 rarity UP
-- ============================================================================
