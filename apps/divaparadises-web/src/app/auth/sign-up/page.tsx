import type { Metadata } from "next";

import { SupabaseSignUpForm } from "@/components/auth/supabase-sign-up-form";

export const metadata: Metadata = {
  title: "Sign up — DIVAPARADISES",
  description: "สมัครสมาชิก Divaparadises Creative Universe Platform",
};

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <SupabaseSignUpForm />
      </div>
    </div>
  );
}