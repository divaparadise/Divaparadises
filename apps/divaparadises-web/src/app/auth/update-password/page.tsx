import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { AuthShell } from "@/components/auth/auth-shell";
import { UpdatePasswordForm } from "@/components/auth/update-password-form";
import { getCurrentUser } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Update password — DIVAPARADISES",
  description: "ตั้งรหัสผ่านใหม่สำหรับบัญชี Divaparadises",
};

// อ่าน session (cookie) → blocking route (Next 16 cacheComponents)
export const instant = false;

export default async function Page() {
  const user = await getCurrentUser();

  // ต้องมี session จากลิงก์ recovery เท่านั้น
  if (!user) {
    redirect("/auth/forgot-password");
  }

  return (
    <AuthShell
      title="ตั้งรหัสผ่านใหม่"
      subtitle="กำหนดรหัสผ่านใหม่สำหรับบัญชีของคุณ"
      footer="© DIVAPARADISES · Creative Universe Platform"
    >
      <UpdatePasswordForm />
    </AuthShell>
  );
}