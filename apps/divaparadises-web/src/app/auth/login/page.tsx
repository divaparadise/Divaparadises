import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in — DIVAPARADISES",
  description: "เข้าสู่ระบบ Divaparadises Creative Universe Platform",
};

// อ่าน searchParams (?email=) → blocking route (Next 16 cacheComponents)
export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{ email?: string }>;
};

export default async function Page({ searchParams }: LoginPageProps) {
  const { email } = await searchParams;

  return (
    <AuthShell
      title="เข้าสู่ระบบ"
      subtitle="เข้าสู่จักรวาลของนักสร้างสรรค์ — เลือกช่องทางที่คุณสะดวก"
      footer="© DIVAPARADISES · Creative Universe Platform"
    >
      <LoginForm defaultEmail={email ?? ""} />
    </AuthShell>
  );
}