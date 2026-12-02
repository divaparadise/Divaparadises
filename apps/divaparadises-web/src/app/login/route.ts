import { NextResponse, type NextRequest } from "next/server";

/**
 * `/login` เป็นทางลัดไปยัง `/#login` (แผงเข้าสู่ระบบบนหน้าแรก)
 * ค่า query เดิมทั้งหมด (`registered`, `from`, `email`) ถูกส่งต่อให้หน้าแรก
 *
 * เป็น route handler (ไม่ใช่ page) เพื่อให้ได้ HTTP 307 จริง
 * — หน้าแรกอ่าน query ฝั่ง client ผ่าน `AuthSection`
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const params = new URLSearchParams();

  for (const key of ["registered", "from", "email"] as const) {
    const value = searchParams.get(key);

    if (value) params.set(key, value);
  }

  const query = params.toString();

  return NextResponse.redirect(
    new URL(`/${query ? `?${query}` : ""}#login`, request.url),
    307,
  );
}