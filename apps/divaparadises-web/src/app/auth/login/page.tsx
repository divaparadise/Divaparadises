import type { Metadata } from "next";

import { SupabaseLoginForm } from "@/components/auth/supabase-login-form";

export const metadata: Metadata = {
  title: "Sign in — DIVAPARADISES",
  description: "เข้าสู่ระบบ Divaparadises Creative Universe Platform",
};

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <SupabaseLoginForm />
      </div>
    </div>
  );
}