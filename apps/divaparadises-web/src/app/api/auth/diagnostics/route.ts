import { NextResponse } from "next/server";

import { isSecureRequest } from "@/lib/auth/cookie";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase/server";

/**
 * Diagnostics สำหรับตรวจสุขภาพระบบ auth (ไม่คืนข้อมูลลับ)
 * ---------------------------------------------------------------------------
 * เปิดใช้เฉพาะ: NODE_ENV !== "production" หรือส่ง header
 * `x-diagnostics-token: <AUTH_DIAGNOSTICS_TOKEN>` (เมื่อตั้ง env นี้ไว้)
 */
export async function GET(request: Request) {
  const token = process.env.AUTH_DIAGNOSTICS_TOKEN;
  const provided = request.headers.get("x-diagnostics-token");
  const isProduction = process.env.NODE_ENV === "production";
  const allowed = !isProduction || (Boolean(token) && provided === token);

  if (!allowed) {
    return NextResponse.json(
      { success: false, error: "Not found" },
      { status: 404 },
    );
  }

  const db: Record<string, unknown> = { connected: false };

  try {
    const [members, profiles, wallets, rateLimits, tokens, demo] = await Promise.all([
      prisma.member.count(),
      prisma.profile.count(),
      prisma.wallet.count(),
      prisma.rateLimit.count(),
      prisma.verificationToken.count(),
      prisma.member.findUnique({
        where: { email: "demo@divaparadises.local" },
        select: { status: true, emailVerified: true },
      }),
    ]);

    db.connected = true;
    db.counts = { members, profiles, wallets, rateLimits, verificationTokens: tokens };
    db.demoMember = demo ?? null;
    db.rateLimitRows = await prisma.rateLimit.findMany({
      select: { identifier: true, action: true, attempts: true, resetAt: true },
      orderBy: { action: "asc" },
    });
  } catch (error) {
    db.error = error instanceof Error ? error.message : String(error);
  }

  return NextResponse.json({
    success: true,
    time: new Date().toISOString(),
    env: {
      nodeEnv: process.env.NODE_ENV ?? "(unset)",
      hasAuthSecret: Boolean(process.env.AUTH_SECRET),
      authSecretLength: process.env.AUTH_SECRET?.length ?? 0,
      exposeVerificationUrl:
        process.env.NODE_ENV !== "production" ||
        process.env.AUTH_EXPOSE_VERIFICATION_URL === "true",
      cookieSecureOverride: process.env.COOKIE_SECURE ?? "(auto)",
    },
    cookie: {
      secureForThisRequest: isSecureRequest(request),
      protocol: (() => {
        try {
          return new URL(request.url).protocol;
        } catch {
          return "unknown";
        }
      })(),
      forwardedProto: request.headers.get("x-forwarded-proto") ?? null,
    },
    supabase: (() => {
      const configured = isSupabaseConfigured();
      let adminClientReady = false;
      let error: string | null = null;

      if (configured) {
        try {
          // สร้าง client เท่านั้น (ไม่ยิง network) เพื่อยืนยันว่า env ใช้งานได้
          getSupabaseAdmin();
          adminClientReady = true;
        } catch (cause) {
          error = cause instanceof Error ? cause.message : String(cause);
        }
      }

      return {
        configured,
        adminClientReady,
        url: process.env.SUPABASE_URL ?? null,
        hasJwksUrl: Boolean(process.env.SUPABASE_JWKS_URL),
        error,
      };
    })(),
    db,
  });
}
