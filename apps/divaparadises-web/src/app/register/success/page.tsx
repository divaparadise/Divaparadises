import type { Metadata } from "next";

import { SuccessContent } from "@/components/auth/success-content";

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
    <main className="flex min-h-dvh w-full items-center justify-center bg-[#09090B] px-4 py-10 sm:px-6">
      <SuccessContent email={email ?? ""} />
    </main>
  );
}