"use server";

import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from "@/lib/auth-schema";

export async function loginAction(prevState: any, formData: FormData) {
  const data = Object.fromEntries(formData.entries());
  const result = loginSchema.safeParse(data);

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors };
  }

  // --- MOCK: แทนการคุยกับ DB ---

  await new Promise((resolve) => setTimeout(resolve, 1000));
  // -------------------------

  return { success: true };
}

export async function registerAction(prevState: any, formData: FormData) {
  const data = Object.fromEntries(formData.entries());
  const result = registerSchema.safeParse(data);

  if (!result.success) {
    return { errors: result.error.flatten().fieldErrors };
  }

  // --- MOCK: แทนการคุยกับ DB ---

  await new Promise((resolve) => setTimeout(resolve, 1000));
  // -------------------------

  return { success: true };
}
