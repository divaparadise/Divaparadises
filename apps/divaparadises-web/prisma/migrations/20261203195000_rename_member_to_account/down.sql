-- ROLLBACK สำหรับ migration 20261203195000_rename_member_to_account
-- Prisma จะไม่รันไฟล์นี้อัตโนมัติ — ใช้ด้วยมือเมื่อต้องการย้อนกลับเท่านั้น
-- ก่อนรัน: สำรองข้อมูลด้วย pg_dump เสมอ (ดู backups/pre-rename-*.dump)

-- 1) ค่า role USER -> MEMBER
UPDATE "roles"
SET "name" = 'MEMBER',
    "description" = 'สมาชิกทั่วไป — อ่าน/ฟัง/คอมเมนต์'
WHERE "name" = 'USER';

-- 2) index ที่มีคำว่า account -> member
DO $$
DECLARE
  r record;
  new_name text;
BEGIN
  FOR r IN
    SELECT ic.relname AS idx, n.nspname AS sch
    FROM pg_index i
    JOIN pg_class ic ON ic.oid = i.indexrelid
    JOIN pg_class t ON t.oid = i.indrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname IN ('accounts', 'profiles', 'wallets')
      AND (ic.relname LIKE '%account%' OR ic.relname LIKE '%user_code%')
  LOOP
    new_name := replace(replace(replace(r.idx, 'account_id', 'member_id'), 'user_code', 'member_code'), 'accounts', 'members');

    IF new_name <> r.idx THEN
      EXECUTE format('ALTER INDEX %I.%I RENAME TO %I', r.sch, r.idx, new_name);
    END IF;
  END LOOP;
END $$;

-- 3) constraint ที่มีคำว่า account -> member
DO $$
DECLARE
  r record;
  new_name text;
BEGIN
  FOR r IN
    SELECT c.conname, n.nspname AS sch, t.relname AS tbl
    FROM pg_constraint c
    JOIN pg_class t ON t.oid = c.conrelid
    JOIN pg_namespace n ON n.oid = t.relnamespace
    WHERE n.nspname = 'public'
      AND t.relname IN ('accounts', 'profiles', 'wallets')
      AND (c.conname LIKE '%account%' OR c.conname LIKE '%user_code%')
  LOOP
    new_name := replace(replace(replace(r.conname, 'account_id', 'member_id'), 'user_code', 'member_code'), 'accounts', 'members');

    IF new_name <> r.conname THEN
      EXECUTE format('ALTER TABLE %I.%I RENAME CONSTRAINT %I TO %I', r.sch, r.tbl, r.conname, new_name);
    END IF;
  END LOOP;
END $$;

-- 4) enum AccountStatus -> MemberStatus
ALTER TYPE "AccountStatus" RENAME TO "MemberStatus";

-- 5) คอลัมน์
ALTER TABLE "profiles" RENAME COLUMN "account_id" TO "member_id";
ALTER TABLE "wallets" RENAME COLUMN "account_id" TO "member_id";
ALTER TABLE "accounts" RENAME COLUMN "user_code" TO "member_code";

-- 6) ตาราง accounts -> members
ALTER TABLE "accounts" RENAME TO "members";
