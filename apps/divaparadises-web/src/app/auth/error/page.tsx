import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "Auth error — DIVAPARADISES",
  description: "เกิดข้อผิดพลาดระหว่างยืนยันตัวตน",
};

// อ่าน searchParams → blocking route (Next 16 cacheComponents)
export const instant = false;

type ErrorPageProps = {
  searchParams: Promise<{ error?: string }>;
};

const FRIENDLY: Record<string, string> = {
  "Missing authorization code": "ลิงก์ยืนยันไม่สมบูรณ์ กรุณาขอลิงก์ใหม่อีกครั้ง",
  "Missing token_hash or type": "ลิงก์ยืนยันไม่สมบูรณ์ กรุณาขอลิงก์ใหม่อีกครั้ง",
};

export default async function Page({ searchParams }: ErrorPageProps) {
  const { error } = await searchParams;
  const detail = error ?? "Unknown error";

  return (
    <AuthShell
      title="ยืนยันตัวตนไม่สำเร็จ"
      subtitle="ลิงก์อาจหมดอายุ ถูกใช้ไปแล้ว หรือถูกเปิดจากอุปกรณ์อื่น"
      footer="© DIVAPARADISES · Creative Universe Platform"
    >
      <div className="flex flex-col gap-5">
        <p
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {FRIENDLY[detail] ?? detail}
        </p>

        <div className="flex flex-col gap-3">
          <Link
            href="/auth/login"
            className="inline-flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-iri-violet via-iri-orchid to-iri-rose px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
          >
            กลับไปหน้าเข้าสู่ระบบ
          </Link>

          <Link
            href="/auth/forgot-password"
            className="inline-flex w-full items-center justify-center rounded-xl border border-iri-line bg-iri-void/50 px-6 py-3 text-sm text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70"
          >
            ขอลิงก์ตั้งรหัสผ่านใหม่
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}