import type { Metadata } from "next";
import Link from "next/link";

import { AuthShell } from "@/components/auth/auth-shell";

export const metadata: Metadata = {
  title: "ยืนยันบัญชีสำเร็จ — DIVAPARADISES",
  description: "บัญชีของคุณได้รับการยืนยันเรียบร้อยแล้ว เข้าสู่ระบบเพื่อเริ่มต้นใช้งาน Divaparadises",
};

const PRIMARY =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-iri-violet via-iri-orchid to-iri-rose px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_40px_-18px_rgba(192,38,211,0.9)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70";
const GHOST =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-iri-line bg-iri-void/50 px-6 py-3 text-sm text-iri-ivory transition hover:border-iri-gold/60 hover:bg-iri-panel focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-iri-gold-light/70";

/**
 * /auth/confirmed — หน้าสำเร็จหลังยืนยันอีเมล
 * ---------------------------------------------------------------------------
 * - เป็นหน้าสาธารณะ (ไม่ต้องมี session) เพราะผู้ใช้อาจเปิดลิงก์จากอุปกรณ์อื่น
 * - ใช้ AuthShell ให้ธีมเดียวกับหน้า auth อื่น
 */
export default function AuthConfirmedPage() {
  return (
    <AuthShell title="🎉 ยืนยันบัญชีสำเร็จแล้ว" subtitle="ยินดีต้อนรับสู่ DIVAPARADISES">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 text-sm leading-relaxed text-iri-mist">
          <p className="text-base font-semibold text-iri-champagne">
            บัญชีของคุณได้รับการยืนยันเรียบร้อยแล้ว ✅
          </p>

          <p>
            ตอนนี้คุณสามารถเข้าสู่ระบบและเริ่มต้นการเดินทางในจักรวาลแห่งการสร้างสรรค์ได้แล้ว
          </p>

          <p>
            ไม่ว่าคุณจะเป็นนักเขียน นักดนตรี นักพัฒนา หรือผู้สร้างสรรค์ผลงานในรูปแบบใด
            DIVAPARADISES พร้อมเป็นพื้นที่ให้คุณแบ่งปันผลงาน เติบโต
            และสร้างโลกของคุณเอง
          </p>
        </div>

        <p className="rounded-2xl border border-iri-line bg-iri-void/60 px-4 py-3 text-center text-[11px] uppercase tracking-[0.28em] text-iri-gold-light">
          Create • Share • Inspire • Build Your World
        </p>

        <div className="flex flex-col gap-2.5">
          <Link href="/auth/login" className={PRIMARY}>
            เข้าสู่ระบบ
          </Link>
          <Link href="/" className={GHOST}>
            กลับสู่หน้าแรก
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
