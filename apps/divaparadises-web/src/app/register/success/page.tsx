import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpSuccessContent } from "@/components/auth/sign-up-success-content";

export const metadata: Metadata = {
  title: "Account created — DIVAPARADISES",
  description: "ยืนยันอีเมลของคุณเพื่อเริ่มใช้งาน Divaparadises",
};

// อ่าน searchParams แบบ runtime → blocking route (Next 16 cacheComponents)
export const instant = false;

type SuccessPageProps = {
  searchParams: Promise<{ email?: string }>;
};

export default async function RegisterSuccessPage({ searchParams }: SuccessPageProps) {
  const { email } = await searchParams;

  return (
    <AuthShell
      title="ยืนยันอีเมลของคุณ"
      subtitle="เหลืออีกขั้นเดียวก็เริ่มใช้งานได้"
      footer="© DIVAPARADISES · Creative Universe Platform"
    >
      <SignUpSuccessContent email={email ?? ""} />
    </AuthShell>
  );
}