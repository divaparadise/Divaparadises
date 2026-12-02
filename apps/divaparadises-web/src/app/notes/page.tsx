import type { Metadata } from "next";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Notes — DIVAPARADISES",
  description: "ตัวอย่างการดึงข้อมูลตาราง notes จาก Supabase ผ่าน Next.js",
};

// อ่านข้อมูล runtime ผ่าน server client → blocking route (Next 16 cacheComponents)
export const instant = false;

export default async function Notes() {
  const supabase = getSupabaseServerClient();

  const { data: notes } = await supabase.from("notes").select();

  return <pre>{JSON.stringify(notes, null, 2)}</pre>;
}