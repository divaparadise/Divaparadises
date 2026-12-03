import type { Metadata } from "next";

import { AuthErrorContent } from "@/components/auth/auth-error-content";

export const metadata: Metadata = {
  title: "Auth error — DIVAPARADISES",
  description: "เกิดข้อผิดพลาดระหว่างยืนยันตัวตน",
};

// อ่าน searchParams → blocking route (Next 16 cacheComponents)
export const instant = false;

type ErrorPageProps = {
  searchParams: Promise<{ error?: string; error_code?: string; error_description?: string; email?: string }>;
};

export default async function Page({ searchParams }: ErrorPageProps) {
  const { error, error_code: errorCode, error_description: description, email } = await searchParams;

  return (
    <AuthErrorContent
      error={error}
      errorCode={errorCode}
      description={description}
      email={email}
    />
  );
}
