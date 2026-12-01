/*
  Profiles timestamps — เติม created_at/updated_at ให้แถวเดิมก่อน แล้วค่อยถอด default
  (schema ใช้ @updatedAt → Prisma เป็นคนเซ็ตค่า ไม่ต้องมี DB default)
*/
-- AlterTable (backfill ด้วย CURRENT_TIMESTAMP)
ALTER TABLE "profiles" ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable (ถอด default ของ updated_at เพื่อให้ตรงกับ schema.prisma)
ALTER TABLE "profiles" ALTER COLUMN "updated_at" DROP DEFAULT;

