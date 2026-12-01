import type { Metadata } from "next";


import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Register — DIVAPARADISES",
  description: "สมัครสมาชิก Divaparadises Creative Universe Platform",
};

import { useEffect } from 'react';

export default function RegisterPage() {
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    if (registered) {
      redirect("/");
    }
  }, [registered]);

  return (
    <AuthShell
      heading={
        <div>
          <p className="text-[10px] uppercase tracking-[0.4em] text-brand-soft">
            Create account
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-paper sm:text-3xl">
            เปิดจักรวาลของคุณ
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            สมัครสมาชิกเพื่อเริ่มอ่าน/ฟัง ได้กระเป๋าเงินเริ่มต้น 0 USD และพื้นที่สร้างสรรค์ของคุณ
          </p>
        </div>
      }
    >
      <RegisterForm onRegistered={() => setRegistered(true)} />
    </AuthShell>
  );
}
