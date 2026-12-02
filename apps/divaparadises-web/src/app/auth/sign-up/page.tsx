import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Sign up — DIVAPARADISES",
  description: "สมัครสมาชิก Divaparadises Creative Universe Platform",
};

/** `/auth/sign-up` เป็นทางลัดไปยัง `/register` (หน้า Register หลัก) */
export default function SignUpPage() {
  redirect("/register");
}