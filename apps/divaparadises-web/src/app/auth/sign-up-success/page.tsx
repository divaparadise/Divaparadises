import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { SignUpSuccessContent } from "@/components/auth/sign-up-success-content";

export const metadata: Metadata = {
  title: "Sign up successful — DIVAPARADISES",
  description: "ยืนยันอีเมลเพื่อเริ่มใช้งาน Divaparadises",
};

// อ่าน searchParams (?email=) → blocking route (Next 16 cacheComponents)
export const instant = false;

type PageProps = {
  searchParams: Promise<{ email?: string }>;
};

export default async function Page({ searchParams }: PageProps) {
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