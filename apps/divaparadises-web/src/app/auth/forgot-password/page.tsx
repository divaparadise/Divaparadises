import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset password — DIVAPARADISES",
  description: "ขอลิงก์ตั้งรหัสผ่านใหม่",
};

export default function Page() {
  return (
    <AuthShell
      title="ลืมรหัสผ่าน"
      subtitle="กรอกอีเมลของคุณ แล้วเราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ให้"
      footer="© DIVAPARADISES · Creative Universe Platform"
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}