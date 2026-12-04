import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

/**
 * ออกจากระบบ (Supabase session)
 * ---------------------------------------------------------------------------
 * รองรับ `<form action="/api/auth/logout" method="post">` ใน DashboardLayout
 * - เรียก `signOut()` เพื่อล้าง session และ cookie
 * - ใช้ HTTP 303 See Other เพื่อเปลี่ยน POST เป็น GET ไปยัง `/auth/login`
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      await supabase.auth.signOut({ scope: "local" });
    }
  } catch {
    // ยังคง redirect กลับหน้า login แม้ signOut มีปัญหาชั่วคราว
  }

  return NextResponse.redirect(new URL("/auth/login", request.url), { status: 303 });
}
