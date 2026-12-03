import { NextResponse, type NextRequest } from "next/server";

/**
 * `/register` เป็นทางลัดไปยัง `/auth/register` (หน้า register หลัก)
 * คง query เดิม (`from`, `next`, `email`) ไว้ทั้งหมด
 *
 * เป็น route handler เพื่อให้ได้ HTTP 307 จริง
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const params = new URLSearchParams();

  for (const key of ["from", "next", "email"] as const) {
    const value = searchParams.get(key);

    if (value) params.set(key, value);
  }

  const query = params.toString();

  return NextResponse.redirect(
    new URL(`/auth/register${query ? `?${query}` : ""}`, request.url),
    307,
  );
}
