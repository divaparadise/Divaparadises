"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";

import { AUTH_GHOST_BUTTON_CLASS } from "@/components/auth/auth-field";
import { LoginForm } from "@/components/auth/login-form";
import { OAuthButtons } from "@/components/auth/oauth-buttons";

type LoginPanelProps = {
  redirectTo?: string;
  defaultEmail?: string;
  /** แบนเนอร์/ประกาศเหนือฟอร์ม (เช่น "สมัครสำเร็จ") */
  notice?: ReactNode;
};

/**
 * Login panel แบบ Leonardo: โชว์ OAuth ก่อน → กด "Continue with Email"
 * แล้วค่อยเผยฟอร์มอีเมล (progressive disclosure) หน้าแรกจึงสะอาด
 */
export function LoginPanel({ redirectTo = "/dashboard", defaultEmail = "", notice }: LoginPanelProps) {
  const [showEmailForm, setShowEmailForm] = useState(Boolean(defaultEmail));

  return (
    <div className="flex flex-col gap-5">
      {notice}

      <OAuthButtons />

      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted/70">หรือ</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      {showEmailForm ? (
        <LoginForm redirectTo={redirectTo} defaultEmail={defaultEmail} />
      ) : (
        <button
          type="button"
          onClick={() => setShowEmailForm(true)}
          className={AUTH_GHOST_BUTTON_CLASS}
        >
          Continue with Email
        </button>
      )}

      <p className="text-center text-[11px] text-muted/70">
        ยังไม่มีบัญชี?{" "}
        <Link href="/#register" className="text-brand-soft underline-offset-4 hover:underline">
          สมัครสมาชิก
        </Link>
      </p>
    </div>
  );
}
