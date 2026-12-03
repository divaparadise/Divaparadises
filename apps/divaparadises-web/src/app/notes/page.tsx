import type { Metadata } from "next";

import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Notes — DIVAPARADISES",
  description: "ตัวอย่างการดึงข้อมูลตาราง notes จาก Supabase ผ่าน Next.js",
};

// อ่านข้อมูล runtime ผ่าน server client → blocking route (Next 16 cacheComponents)
export const instant = false;

export default async function Notes() {
  const supabase = await createClient();

  const { data: notes } = await supabase.from("notes").select();

  return (
    <div className="flex flex-1 flex-col">
      <main className="flex-1 px-5 py-8">
        <pre>{JSON.stringify(notes, null, 2)}</pre>
      </main>
    </div>
  );
}