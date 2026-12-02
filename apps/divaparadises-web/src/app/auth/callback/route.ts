import { NextResponse, type NextRequest } from "next/server";

import { safeNextPath } from "@/lib/supabase/redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * OAuth / Magic Link / Recovery callback — แลก `code` เป็น session (PKCE)
 * ---------------------------------------------------------------------------
 * - ตรวจ `next` ด้วย safeNextPath (กัน open redirect)
 * - ถ้าแลก code ไม่สำเร็จ → `/auth/error?error=…` (encode แล้ว)
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const next = safeNextPath(searchParams.get("next"), "/dashboard", origin);

  if (!code) {
    return NextResponse.redirect(
      `${origin}/auth/error?error=${encodeURIComponent("Missing authorization code")}`,
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(
      `${origin}/auth/error?error=${encodeURIComponent(error.message)}`,
    );
  }

  return NextResponse.redirect(`${origin}${next}`);
}