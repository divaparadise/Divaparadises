-- ===========================================================================
-- DIVAPARADISES — Phase 2D: Storage Foundation (DOWN / Rollback)
-- ลำดับ: policies → objects (ถ้ามี) → buckets
-- ===========================================================================
begin;

-- 3) Policies
drop policy if exists "avatars owner insert" on storage.objects;
drop policy if exists "avatars owner update" on storage.objects;
drop policy if exists "avatars owner delete" on storage.objects;
drop policy if exists "covers owner insert"  on storage.objects;
drop policy if exists "covers owner update"  on storage.objects;
drop policy if exists "covers owner delete"  on storage.objects;

-- 2) Read policies
drop policy if exists "avatars public read" on storage.objects;
drop policy if exists "covers public read"  on storage.objects;

-- 1) Buckets — ⚠️ ลบผ่าน SQL ไม่ได้
--    Supabase มี trigger `storage.protect_delete()` ป้องกันทั้ง storage.objects และ storage.buckets
--    → ต้องลบไฟล์และ bucket ผ่าน Storage API / Dashboard เท่านั้น
--
--    ขั้นตอน rollback เต็มรูปแบบ (ทำนอก SQL นี้):
--      1) ลบไฟล์ทั้งหมดใน bucket (Storage API: DELETE /storage/v1/object/{bucket}/{path})
--      2) ลบ bucket (Storage API: DELETE /storage/v1/bucket/{id})
--         ตัวอย่าง:
--           curl -X DELETE "https://<ref>.supabase.co/storage/v1/bucket/avatars" \
--                -H "apikey: <service_key>" -H "Authorization: Bearer <service_key>"
--           curl -X DELETE "https://<ref>.supabase.co/storage/v1/bucket/covers"  \
--                -H "apikey: <service_key>" -H "Authorization: Bearer <service_key>"
--
--    SQL นี้จึงทำได้เพียง "ถอด policy" เพื่อปิดการเข้าถึงก่อน

commit;

-- ทางเลือก: ลบไฟล์ผ่าน Storage API/แดชบอร์ดก่อน แล้วจึงรัน specific drop
