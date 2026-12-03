-- Terminology refactor: Member -> Account / User (DIVAPARADISES)
-- Auth Identity = Account (ตาราง accounts) · Platform User = User (คอลัมน์ user_code)
--
-- หมายเหตุ: ไฟล์นี้เป็น migration แบบ rename เท่านั้น ไม่ลบข้อมูล
-- Rollback: ดู down.sql ในโฟลเดอร์เดียวกัน (ต้องรันด้วยมือ)

-- 1) ตาราง members -> accounts
ALTER TABLE "members" RENAME TO "accounts";

-- 2) คอลัมน์
ALTER TABLE "accounts" RENAME COLUMN "member_code" TO "user_code";
ALTER TABLE "profiles" RENAME COLUMN "member_id" TO "account_id";
ALTER TABLE "wallets" RENAME COLUMN "member_id" TO "account_id";

-- 3) enum MemberStatus -> AccountStatus
ALTER TYPE "MemberStatus" RENAME TO "AccountStatus";

-- 4) เปลี่ยนชื่อ constraint ที่ยังมีคำว่า member (pkey / fkey / not null)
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
      AND c.conname LIKE '%member%'
  LOOP
    new_name := replace(replace(replace(r.conname, 'member_id', 'account_id'), 'member_code', 'user_code'), 'members', 'accounts');

    IF new_name <> r.conname THEN
      EXECUTE format('ALTER TABLE %I.%I RENAME CONSTRAINT %I TO %I', r.sch, r.tbl, r.conname, new_name);
    END IF;
  END LOOP;
END $$;

-- 5) เปลี่ยนชื่อ index ที่ยังมีคำว่า member (unique index ที่ไม่ผูกกับ constraint)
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
      AND ic.relname LIKE '%member%'
  LOOP
    new_name := replace(replace(replace(r.idx, 'member_id', 'account_id'), 'member_code', 'user_code'), 'members', 'accounts');

    IF new_name <> r.idx THEN
      EXECUTE format('ALTER INDEX %I.%I RENAME TO %I', r.sch, r.idx, new_name);
    END IF;
  END LOOP;
END $$;

-- 6) ค่า role MEMBER -> USER (id เดิม จึงไม่กระทบ FK)
UPDATE "roles"
SET "name" = 'USER',
    "description" = 'ผู้ใช้ทั่วไป — อ่าน/ฟัง/คอมเมนต์'
WHERE "name" = 'MEMBER';
