-- Backfill display_name / full_name ใน auth.users จาก account_name
-- ---------------------------------------------------------------------------
-- วันที่รันจริง: 2026-12-03 · โปรเจกต์ Supabase: otexdelnzlfzaqvjnbkt
-- ผลที่ได้: อัปเดต 2 แถว (ผู้ใช้เดิม) · ไม่แตะ public.profiles · ไม่แตะ trigger
--
-- หลักการ
-- - เติมเฉพาะคอลัมน์ที่ว่าง (ไม่เขียนทับค่าที่ผู้ใช้ตั้งไว้)
-- - ลำดับค่า: display_name เดิม → account_name → อีเมล (ก่อน @)
-- - ใช้ใน transaction เดียว และควรมี backup ก่อนรันบนข้อมูลจริง
--
-- ที่มา: Supabase Studio (Authentication → Users) แสดงคอลัมน์ "Display Name"
--        จาก user_metadata.display_name (fallback full_name) ซึ่งผู้ใช้ที่สมัคร
--        ก่อนการแก้ไข (2026-12-03) มีเพียง account_name จึงแสดงช่องว่าง
--
-- หมายเหตุ: ตั้งแต่ commit ที่เพิ่ม display_name/full_name ใน signUp()'s
--          options.data แล้ว ผู้สมัครใหม่จะได้ค่าทั้งสองอัตโนมัติ ไม่ต้องรันไฟล์นี้ซ้ำ

begin;

update auth.users u
   set raw_user_meta_data =
         coalesce(u.raw_user_meta_data, '{}'::jsonb)
         || jsonb_build_object(
              'display_name',
              coalesce(
                nullif(u.raw_user_meta_data->>'display_name', ''),
                nullif(u.raw_user_meta_data->>'account_name', ''),
                split_part(u.email, '@', 1)
              )
            )
         || case
              when nullif(u.raw_user_meta_data->>'full_name', '') is null
              then jsonb_build_object(
                     'full_name',
                     coalesce(
                       nullif(u.raw_user_meta_data->>'account_name', ''),
                       split_part(u.email, '@', 1)
                     )
                   )
              else '{}'::jsonb
            end
 where nullif(u.raw_user_meta_data->>'display_name', '') is null;

-- ตรวจผลก่อน commit (ควรเห็น display_name / full_name มีค่า)
select left(email, 3) || '***' as email_prefix,
       raw_user_meta_data->>'display_name' as display_name,
       raw_user_meta_data->>'full_name' as full_name
  from auth.users
 order by created_at desc;

commit;
