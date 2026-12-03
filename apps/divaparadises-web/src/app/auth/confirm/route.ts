import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { safeNextPath } from "@/lib/supabase/redirect";
import { createClient } from "@/lib/supabase/server";

/**
 * Email confirmation / recovery / magic link (token_hash flow)
 * ---------------------------------------------------------------------------
 * ใช้ใน Email Template:
 *   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/auth/confirmed
 *
 * - `type=email` (ยืนยันอีเมล) → ค่าเริ่มต้นไปหน้าสำเร็จ `/auth/confirmed`
 * - type อื่น (recovery / magiclink) → ค่าเริ่มต้นเดิม `/dashboard`
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const fallbackNext = type === "email" ? "/auth/confirmed" : "/dashboard";
  const next = safeNextPath(searchParams.get("next"), fallbackNext, origin);

  if (!tokenHash || !type) {
    return NextResponse.redirect(
      `${origin}/auth/error?error=${encodeURIComponent("Missing token_hash or type")}`,
    );
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });

  if (error) {
    return NextResponse.redirect(
      `${origin}/auth/error?error=${encodeURIComponent(error.message)}`,
    );
  }

  return NextResponse.redirect(`${origin}${next}`);
}