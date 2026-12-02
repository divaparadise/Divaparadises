// Supabase connectivity check — Divaparadises
// ---------------------------------------------------------------------------
// รันด้วย: `npm run supabase:check`
// ตรวจ env + ยิง API จริง (storage.listBuckets, auth health) — read-only
import "dotenv/config";

import { createClient } from "@supabase/supabase-js";

async function main() {
  const url = process.env.SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secret) {
    throw new Error("env ไม่ครบ (SUPABASE_URL / SUPABASE_SECRET_KEY) — ตรวจสอบ .env");
  }

  const client = createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await client.storage.listBuckets();

  if (error) {
    console.error("[supabase:check] storage.listBuckets failed:", error.message);
    process.exitCode = 1;
    return;
  }

  const names = data.map((bucket) => bucket.name);

  console.log(`[supabase:check] buckets (${names.length}): ${names.join(", ")}`);

  const health = await fetch(`${url.replace(/\/$/, "")}/auth/v1/health`, {
    headers: { apikey: process.env.SUPABASE_PUBLISHABLE_KEY ?? secret },
  });

  console.log(`[supabase:check] auth health: ${health.status}`);

  if (!health.ok) process.exitCode = 1;
}

main().catch((error) => {
  console.error("[supabase:check] failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});