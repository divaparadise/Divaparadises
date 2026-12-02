// Reset rate limits — Divaparadises
// ---------------------------------------------------------------------------
// รันด้วย: `npm run db:reset-rate-limits`
// ใช้เมื่อถูกบล็อกด้วยข้อความ "Too many attempts" ระหว่างพัฒนา/ทดสอบ
// (ลบทุกแถวในตาราง rate_limits — ไม่กระทบข้อมูลอื่น)
import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set — ตรวจสอบ apps/divaparadises-web/.env");
}

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const before = await prisma.rateLimit.count();
  const result = await prisma.rateLimit.deleteMany({});

  // ตรวจว่าตารางว่างหลังลบ (ต้องได้ 0 แถว)
  const rows = await prisma.rateLimit.findMany({
    select: { identifier: true, action: true, attempts: true },
  });

  console.log(
    `[db:reset-rate-limits] deleted ${result.count} row(s) — before: ${before}, remaining: ${rows.length}`,
  );
}

main()
  .catch((error) => {
    console.error("[db:reset-rate-limits] failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
