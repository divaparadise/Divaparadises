// Supabase connectivity check — Divaparadises
// ---------------------------------------------------------------------------
// รันด้วย: `npm run supabase:check`
// ตรวจว่า `@supabase/server` อ่าน env ได้ + ยิง API จริง (storage.listBuckets)
// ไม่แก้ข้อมูลใด ๆ (read-only)
import "dotenv/config";

import { createAdminClient } from "@supabase/server/core";

async function main() {
  const url = process.env.SUPABASE_URL;
  const hasSecret = Boolean(
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SECRET_KEYS,
  );






  if (!url || !hasSecret) {
    throw new Error("env ไม่ครบ — ตรวจสอบ apps/divaparadises-web/.env");
  }

  const client = createAdminClient();

  // read-only call: ยืนยันว่า key + URL ใช้งานได้จริง
  const { data, error } = await client.storage.listBuckets();

  if (error) {

    process.exitCode = 1;
    return;
  }



  const bucketNames = data.map((bucket) => bucket.name);
  console.log(
    `[supabase:check] buckets (${bucketNames.length}): ${bucketNames.join(", ")}`,
  );

  // ตรวจว่า Auth endpoint ตอบ (health)
  const health = await fetch(`${url.replace(/\/$/, "")}/auth/v1/health`, {
    headers: {
      apikey:
        process.env.SUPABASE_PUBLISHABLE_KEY ??
        process.env.SUPABASE_SECRET_KEY ??
        "",
    },
  });


  if (!health.ok) process.exitCode = 1;
}

main().catch((error) => {
  console.error("[supabase:check] failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
