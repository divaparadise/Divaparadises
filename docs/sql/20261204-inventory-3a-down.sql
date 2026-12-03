-- ============================================================================
-- DIVAPARADISES — Phase 3A: Inventory Foundation (DOWN / ROLLBACK)
-- ----------------------------------------------------------------------------
-- ใช้ย้อนกลับเฉพาะ Phase 3A · ไม่แตะ notes / profiles / roles / user_roles / storage
-- ครอบคลุม amendment ที่อนุมัติแล้ว:
--   A1 metadata (RPC signature jsonb)   -> drop ทั้ง signature ใหม่ + legacy
--   A2 categories 9 หมวด                -> ไม่ต้องแก้ (ลบตารางทิ้ง)
--   A5 seed 20 รายการ                   -> หายไปพร้อม drop table
-- ⚠️ ลบข้อมูล inventory ทั้งหมด (items + events + seed 20 รายการ) — ต้อง pg_dump ก่อน
-- หมายเหตุ: notes hardening (A4) แยกไฟล์ → 20261204-notes-hardening-down.sql
-- ไฟล์นี้ "ไม่มี" begin/commit — ผู้เรียกต้องครอบ transaction เอง
--   psql "$URL" -v ON_ERROR_STOP=1 --single-transaction -f <ไฟล์นี้>
-- ============================================================================

-- 1) ลบ RPC ก่อน (กัน dependency ไปยังตารางที่จะถูกลบ) ------------------------
--    A1: signature ใหม่ (มี jsonb) + legacy signature (ก่อน A1) เผื่อเคย apply ไว้
drop function if exists public.inventory_revoke(uuid, text, integer, text, jsonb);
drop function if exists public.inventory_revoke(uuid, text, integer, text);
drop function if exists public.inventory_set_equipped(text, boolean);
drop function if exists public.inventory_consume(text, integer, jsonb);
drop function if exists public.inventory_consume(text, integer);
drop function if exists public.inventory_grant(uuid, text, integer, text, text, uuid, jsonb);
drop function if exists public.inventory_grant(uuid, text, integer, text, text, uuid);
drop function if exists public.inventory_quantity(uuid, uuid);

-- 2) ลบ trigger แล้วจึงลบ trigger function ------------------------------------
drop trigger if exists inventory_items_touch_updated_at on public.inventory_items;
drop trigger if exists item_definitions_touch_updated_at on public.item_definitions;
drop function if exists public.inventory_touch_updated_at();

-- 3) ลบตาราง (policy + index ถูก drop ตามอัตโนมัติ) ---------------------------
--    ลำดับ: ledger → ownership → catalog (ตาม FK)
drop table if exists public.inventory_events;
drop table if exists public.inventory_items;
drop table if exists public.item_definitions;

-- 4) ตรวจหลัง rollback (รันมือ) ----------------------------------------------
--   select to_regclass('public.item_definitions') as item_definitions,
--          to_regclass('public.inventory_items')  as inventory_items,
--          to_regclass('public.inventory_events') as inventory_events;   -- ต้องได้ NULL ทั้ง 3
--   select proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
--    where n.nspname = 'public' and proname like 'inventory%';            -- ต้องได้ 0 แถว
--   select count(*) from pg_policies
--    where schemaname = 'public' and tablename like any (array['item%','inventory%']);  -- ต้องได้ 0
-- ============================================================================
-- END OF FILE — Phase 3A DOWN
-- ============================================================================
