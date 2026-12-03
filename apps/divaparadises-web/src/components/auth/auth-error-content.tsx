"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

import { AuthShell } from "@/components/auth/auth-shell";

const PRIMARY =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-iri-violet via-iri-orchid to-iri-rose px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_-18px_rgba(192,38,211,0.9)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70";
const GHOST =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-iri-line bg-iri-void/50 px-6 py-3 text-sm text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70";

/** ข้อความที่แปลไว้สำหรับ error ที่พบบ่อย (จาก query string) */
const FRIENDLY: Record<string, string> = {
  "Missing authorization code": "ลิงก์ยืนยันไม่สมบูรณ์ กรุณาขอลิงก์ใหม่อีกครั้ง",
  "Missing token_hash or type": "ลิงก์ยืนยันไม่สมบูรณ์ กรุณาขอลิงก์ใหม่อีกครั้ง",
};

type AuthErrorState = {
  error?: string;
  errorCode?: string;
  description?: string;
};

type AuthErrorContentProps = AuthErrorState & {
  /** อีเมลที่แนบมากับลิงก์ (ถ้ามี) ใช้เติมในหน้าขอยืนยันใหม่ */
  email?: string;
};

function isExpiredError({ error, errorCode, description }: AuthErrorState): boolean {
  const code = (errorCode ?? "").toLowerCase();
  if (code === "otp_expired" || code === "token_expired") return true;

  const text = `${error ?? ""} ${description ?? ""}`.toLowerCase();

  return (
    text.includes("expired") ||
    text.includes("invalid or has expired") ||
    text.includes("already been used")
  );
}

/** hash ของ URL เป็น "external store" — หลีกเลี่ยง setState ใน effect */
function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);

  return () => window.removeEventListener("hashchange", callback);
}

function getHashSnapshot(): string {
  return typeof window === "undefined" ? "" : window.location.hash;
}

/** อ่าน error จาก hash (`#error_code=otp_expired&…`) ที่ Supabase ส่งมาใน implicit flow */
function parseHashState(hash: string): AuthErrorState {
  const raw = hash.replace(/^#/, "");

  if (!raw) return {};

  const params = new URLSearchParams(raw);

  return {
    error: params.get("error") ?? undefined,
    errorCode: params.get("error_code") ?? undefined,
    description: params.get("error_description") ?? undefined,
  };
}

/**
 * เนื้อหาหน้า /auth/error
 * ---------------------------------------------------------------------------
 * - อ่าน error จาก query string (server) และจาก **hash** (`#error_code=…`)
 *   ซึ่ง Supabase ใช้ส่ง error ของ implicit flow — server อ่าน hash ไม่ได้
 * - แยกข้อความตาม `error_code` โดยมี fallback กลาง ๆ สำหรับ error ที่ไม่รู้จัก
 */
export function AuthErrorContent({ error, errorCode, description, email }: AuthErrorContentProps) {
  const hash = useSyncExternalStore(subscribeToHash, getHashSnapshot, () => "");
  const hashState = parseHashState(hash);

  // ล้าง error hash ออกจาก URL (ไม่มี setState → ปลอดภัยกับกฎ react-hooks)
  useEffect(() => {
    if (!hash) return;

    window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, [hash]);

  const state: AuthErrorState = {
    error: hashState.error ?? error,
    errorCode: hashState.errorCode ?? errorCode,
    description: hashState.description ?? description,
  };

  if (isExpiredError(state)) {
    return (
      <AuthShell
        title="ลิงก์นี้ถูกใช้งานแล้ว หรือหมดอายุแล้ว"
        subtitle="ไม่ต้องกังวล — บัญชีของคุณยังอยู่ครบ"
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-3 text-sm leading-relaxed text-iri-mist">
            <p>
              หากคุณได้ยืนยันอีเมลสำเร็จไปก่อนหน้านี้ คุณสามารถเข้าสู่ระบบได้ทันที
            </p>
            <p>หากยังไม่ได้ยืนยันบัญชี กรุณาขอลิงก์ยืนยันใหม่</p>
          </div>

          <div className="flex flex-col gap-2.5">
            <Link href="/auth/login" className={PRIMARY}>
              เข้าสู่ระบบ
            </Link>

            <Link
              href={
                email
                  ? `/auth/register/success?email=${encodeURIComponent(email)}`
                  : "/auth/register/success"
              }
              className={GHOST}
            >
              ขออีเมลยืนยันใหม่
            </Link>
          </div>
        </div>
      </AuthShell>
    );
  }

  const detail = state.description ?? state.error ?? "Unknown error";

  return (
    <AuthShell
      title="ยืนยันตัวตนไม่สำเร็จ"
      subtitle="ลิงก์อาจหมดอายุ ถูกใช้ไปแล้ว หรือถูกเปิดจากอุปกรณ์อื่น"
    >
      <div className="flex flex-col gap-5">
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {FRIENDLY[detail] ?? detail}
        </p>

        <div className="flex flex-col gap-2.5">
          <Link href="/auth/login" className={PRIMARY}>
            กลับไปหน้าเข้าสู่ระบบ
          </Link>

          <Link href="/auth/forgot-password" className={GHOST}>
            ขอลิงก์ตั้งรหัสผ่านใหม่
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
