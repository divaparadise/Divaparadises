import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { verifyEmailToken } from "@/lib/auth/verification";

export const metadata: Metadata = {
  title: "Verify Email — DIVAPARADISES",
  description: "ยืนยันอีเมลสำหรับบัญชี Divaparadises",
};

type VerifyEmailPageProps = {
  searchParams: Promise<{ token?: string; status?: string; email?: string }>;
};

export default function VerifyEmailPage({ searchParams }: VerifyEmailPageProps) {
  return (
    <main className="relative isolate flex min-h-dvh items-center justify-center overflow-hidden px-5 py-16 sm:px-8">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(88,28,135,0.45), transparent 70%), radial-gradient(ellipse 60% 45% at 20% 90%, rgba(56,189,248,0.14), transparent 65%)",
        }}
      />

      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.35em] text-muted transition hover:text-paper"
        >
          ← DIVAPARADISES
        </Link>

        <div className="mt-6 rounded-3xl border border-white/10 bg-ink/70 p-7 shadow-[0_35px_90px_-40px_rgba(139,92,246,0.65)] backdrop-blur-xl sm:p-9">
          <Suspense fallback={<p className="text-sm text-muted">Verifying…</p>}>
            <VerifyEmailContent searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

async function VerifyEmailContent({ searchParams }: VerifyEmailPageProps) {
  const params = await searchParams;

  // มี token → ตรวจสอบทันที แล้ว redirect ไปหน้าสถานะ
  // (กัน token ถูก consume ซ้ำเมื่อผู้ใช้ refresh หน้า)
  if (params.token) {
    const result = await verifyEmailToken(params.token);
    const query = new URLSearchParams({ status: result.status });

    if (result.email) query.set("email", result.email);

    redirect(`/verify-email?${query.toString()}`);
  }

  const status = params.status ?? "missing";

  if (status === "success") {
    return (
      <Panel
        tone="success"
        eyebrow="Verified"
        title="Email verified successfully"
        description="อีเมลของคุณได้รับการยืนยันแล้ว — เข้าสู่ระบบได้ทันที"
      >
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-gold via-amber-200 to-gold px-6 py-3 text-sm font-medium text-ink transition hover:brightness-105"
        >
          Go to login
        </Link>
      </Panel>
    );
  }

  if (status === "already") {
    return (
      <Panel
        tone="info"
        eyebrow="Already verified"
        title="This email is already verified"
        description="ไม่ต้องยืนยันซ้ำ — เข้าสู่ระบบได้เลย"
      >
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center rounded-full bg-gradient-to-r from-gold via-amber-200 to-gold px-6 py-3 text-sm font-medium text-ink transition hover:brightness-105"
        >
          Go to login
        </Link>
      </Panel>
    );
  }

  if (status === "expired") {
    return (
      <Panel
        tone="warn"
        eyebrow="Link expired"
        title="Verification link expired"
        description="ลิงก์ยืนยันมีอายุ 24 ชั่วโมง — ขอลิงก์ใหม่ได้ด้านล่าง"
      >
        <ResendVerificationForm defaultEmail={params.email ?? ""} />
      </Panel>
    );
  }

  if (status === "invalid") {
    return (
      <Panel
        tone="warn"
        eyebrow="Invalid link"
        title="Invalid verification link"
        description="ลิงก์ไม่ถูกต้องหรือถูกใช้ไปแล้ว — ขอลิงก์ใหม่ได้ด้านล่าง"
      >
        <ResendVerificationForm defaultEmail={params.email ?? ""} />
      </Panel>
    );
  }

  return (
    <Panel
      tone="warn"
      eyebrow="Missing token"
      title="Verification token is missing"
      description="ลิงก์ไม่ครบถ้วน — ขอลิงก์ยืนยันใหม่ได้ด้านล่าง"
    >
      <ResendVerificationForm defaultEmail={params.email ?? ""} />
    </Panel>
  );
}

const TONE_CLASS = {
  success: "border-emerald-400/40 bg-emerald-400/10 text-emerald-200",
  info: "border-sky-400/40 bg-sky-400/10 text-sky-200",
  warn: "border-amber-400/40 bg-amber-400/10 text-amber-100",
} as const;

function Panel({
  tone,
  eyebrow,
  title,
  description,
  children,
}: {
  tone: keyof typeof TONE_CLASS;
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className={`rounded-xl border px-4 py-3 text-[11px] uppercase tracking-[0.3em] ${TONE_CLASS[tone]}`}>
        {eyebrow}
      </div>

      <div>
        <h1 className="text-xl font-semibold tracking-tight text-paper sm:text-2xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
      </div>

      {children}
    </div>
  );
}
