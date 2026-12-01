import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";

/**
 * Prisma Client singleton — Divaparadises
 * ---------------------------------------------------------------------------
 * Prisma 7 ไม่มี Rust engine แล้ว → ต้องส่ง driver adapter (`PrismaPg`) เข้าไป
 * ใช้เฉพาะฝั่ง server เท่านั้น (route handler / server action / server component)
 *
 * DATABASE_URL มาจาก `apps/divaparadises-web/.env`
 *   postgresql://divaparadises_admin:***@localhost:5432/divaparadises_db?schema=public
 */
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set — ตรวจสอบไฟล์ apps/divaparadises-web/.env",
  );
}

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

const adapter = new PrismaPg({ connectionString });

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

// ใน dev ให้ reuse instance เดิม (กัน hot-reload สร้าง connection ซ้ำ)
if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
