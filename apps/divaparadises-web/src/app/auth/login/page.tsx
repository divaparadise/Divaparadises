import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in — DIVAPARADISES",
  description: "เข้าสู่ระบบ Divaparadises Creative Universe Platform",
};

export const instant = false;

export default async function Page() {
  return (
    <AuthShell
      title="เข้าสู่ระบบ"
      subtitle="เข้าสู่จักรวาลของนักสร้างสรรค์ — เลือกช่องทางที่คุณสะดวก"
    >
      <LoginForm />
    </AuthShell>
  );
}