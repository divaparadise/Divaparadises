// Prisma 7 config — Divaparadises
// ---------------------------------------------------------------------------
// - Prisma 7 **ไม่โหลด `.env` ให้อัตโนมัติ** → ต้อง `import "dotenv/config"` ที่นี่
// - ค่า DATABASE_URL อยู่ใน `apps/divaparadises-web/.env`
//   (postgresql://divaparadises_admin:***@localhost:5432/divaparadises_db?schema=public)
// - ถ้าย้ายไปใช้ pooler ของ Supabase ภายหลัง ให้เปลี่ยนแค่ DATABASE_URL ใน .env
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // seed ใช้ tsx รันไฟล์ TypeScript (upsert 3 roles — idempotent)
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
