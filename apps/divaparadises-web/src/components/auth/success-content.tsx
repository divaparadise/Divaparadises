"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { getSupabase } from "@/lib/supabase";

type ResendStatus = "idle" | "sending" | "sent" | "error";

type SuccessContentProps = {
  /** อีเมลที่ลงทะเบียน (ส่งมาจาก server component) */
  email: string;
};

/**
 * เนื้อหาหน้า `/register/success`
 * - แสดงอีเมลที่ลงทะเบียน
 * - ปุ่มส่งอีเมลยืนยันใหม่ (Supabase `resend`)
 * - ปุ่มไปหน้า Sign In
 */
export function SuccessContent({ email }: SuccessContentProps) {
  const [status, setStatus] = useState<ResendStatus>("idle");
  const [message, setMessage] = useState("");

  async function handleResend() {
    if (!email) return;

    try {
      setStatus("sending");
      setMessage("");

      const { error } = await getSupabase().auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;

      setStatus("sent");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not resend the email.");
    }
  }

  return (
    <div className="w-full max-w-[600px] rounded-3xl border border-green-500/40 bg-[#111827] p-6 shadow-2xl sm:p-8">
      <div className="flex flex-col items-center gap-4 text-center">
        <CheckCircle2 className="size-14 text-green-400" aria-hidden />

        <h1 className="text-2xl font-bold text-white sm:text-3xl">
          ✅ Account Created Successfully
        </h1>

        <p className="text-sm leading-relaxed text-[#A1A1AA]">
          Verification email has been sent. Please verify your email before signing in.
        </p>

        {email ? (
          <p className="text-sm text-[#A1A1AA]">
            Email address:{" "}
            <span className="font-medium text-white">{email}</span>
          </p>
        ) : null}
      </div>

      {status === "sent" ? (
        <p
          role="status"
          className="mt-6 rounded-xl border border-green-500/40 bg-green-500/10 px-4 py-3 text-sm text-green-200"
        >
          A new verification email has been sent.
        </p>
      ) : null}

      {status === "error" ? (
        <p
          role="alert"
          className="mt-6 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
        >
          {message || "Could not resend the email. Please try again."}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col gap-3">
        <button
          type="button"
          onClick={handleResend}
          disabled={status === "sending" || !email}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C3AED] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#8B5CF6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "sending" ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              Sending...
            </>
          ) : (
            "Resend Verification Email"
          )}
        </button>

        <Link
          href="/#login"
          className="inline-flex w-full items-center justify-center rounded-xl border border-[#27272A] bg-[#09090B] px-6 py-3 text-sm font-medium text-white transition hover:border-[#7C3AED] hover:bg-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
        >
          Go to Login
        </Link>
      </div>
    </div>
  );
}