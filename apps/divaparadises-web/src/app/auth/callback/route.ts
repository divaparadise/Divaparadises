import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/server";

/**
 * OAuth callback — แลก `code` เป็น session (PKCE)
 * ---------------------------------------------------------------------------
 * Supabase OAuth (`signInWithOAuth`) จะพากลับมาที่นี่พร้อม `?code=...`
 * ต้องแลก code เป็น session ก่อน redirect ไปหน้าปลายทาง
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next.startsWith("/") ? next : "/dashboard"}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/error?error=OAuth%20callback%20failed`);
}