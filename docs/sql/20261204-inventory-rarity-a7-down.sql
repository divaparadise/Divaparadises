-- ============================================================================
-- DIVAPARADISES — A7: Rarity Alignment (DOWN / ROLLBACK)
-- ----------------------------------------------------------------------------
-- ⚠️ คืนค่าเดิม (4 ระดับ: common · rare · epic · legendary)
-- จะล้มเหลวถ้ามีแถวที่ใช้ uncommon / mythic / divine อยู่ → ต้องแก้ข้อมูลก่อน
--   select count(*) from public.item_definitions
--    where rarity in ('uncommon','mythic','divine');   -- ต้องได้ 0
-- ============================================================================

alter table public.item_definitions
  drop constraint if exists item_definitions_rarity_check;

alter table public.item_definitions
  add constraint item_definitions_rarity_check
  check (rarity in ('common', 'rare', 'epic', 'legendary'));
-- ============================================================================
-- END OF FILE — A7 rarity DOWN
-- ============================================================================
