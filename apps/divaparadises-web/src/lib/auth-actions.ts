"use server";

import { loginSchema, registerSchema } from "@/lib/auth-schema";

export type AuthActionState = {
  errors?: Record<string, string[] | undefined>;
  success?: boolean;
};

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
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

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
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
