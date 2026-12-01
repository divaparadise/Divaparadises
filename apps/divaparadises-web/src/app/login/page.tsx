import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginPanel } from "@/components/auth/login-panel";
import { safeRedirectTarget } from "@/lib/auth/redirect";
import { getSession } from "@/lib/auth/session-server";

export const metadata: Metadata = {
  title: "Login — DIVAPARADISES",
  description: "เข้าสู่ระบบ Divaparadises Creative Universe Platform",
};

type LoginPageProps = {
  searchParams: Promise<{ registered?: string; from?: string; email?: string }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <AuthShell
      heading={
        <div>
          <p className="text-[10px] uppercase tracking-[0.4em] text-brand-soft">Sign in</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
            เข้าสู่ระบบ
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            เข้าสู่จักรวาลของนักสร้างสรรค์ — เลือกช่องทางที่คุณสะดวก
          </p>
        </div>
      }
    >
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <LoginGate searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}

/** อ่าน cookie เพื่อเช็กว่าล็อกอินอยู่แล้วหรือไม่ (ต้องอยู่ใน Suspense เพราะ cacheComponents) */
async function LoginGate({ searchParams }: LoginPageProps) {
  const session = await getSession();

  // ล็อกอินอยู่แล้ว → ไปหน้าที่ตั้งใจจะไป (จาก proxy ที่ใส่ ?from=) หรือ /dashboard
  if (session) {
    const { from } = await searchParams;

    const redirectTo = from ? safeRedirectTarget(from) : "/";
    redirect(redirectTo);
  }

  const { registered, from, email } = await searchParams;

  return (
    <LoginPanel
      redirectTo={safeRedirectTarget(from)}
      defaultEmail={email ?? ""}
      notice={
        registered === "1" ? (
          <p
            role="status"
            className="rounded-xl border border-emerald-400/40 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200"
          >
            สร้างบัญชีสำเร็จ — กรุณายืนยันอีเมลแล้วเข้าสู่ระบบ
          </p>
        ) : null
      }
    />
  );
}
