import Link from "next/link";

import { LegalPage, LegalSection, legalMetadata } from "@/components/layout/legal-page";

export const metadata = legalMetadata("Need Help?", "ศูนย์ช่วยเหลือ Divaparadises");

export default function SupportPage() {
  return (
    <LegalPage
      eyebrow="Support"
      title="Need Help?"
      description="คำตอบสำหรับปัญหาที่พบบ่อยในการสมัคร/เข้าสู่ระบบ — ถ้ายังไม่หาย ทีมงานพร้อมช่วย"
    >
      <LegalSection title="เข้าสู่ระบบไม่ได้">
        <ul className="flex list-disc flex-col gap-2 pl-5">
          <li>ตรวจอีเมล/รหัสผ่านให้ถูกต้อง (ระบบไม่บอกว่าอีเมลมีอยู่หรือไม่ เพื่อความปลอดภัย)</li>
          <li>
            ถ้าขึ้นว่า “Please verify your email first.” ให้ขอลิงก์ยืนยันใหม่ที่{" "}
            <Link href="/verify-email" className="text-brand-soft underline underline-offset-4">
              หน้ายืนยันอีเมล
            </Link>
          </li>
          <li>
            ถ้าขึ้น “พยายามหลายครั้งเกินไป” ให้รอตามเวลาที่ระบุ หรือรีเซ็ตตัวนับระหว่างพัฒนาโปรเจกต์ด้วย{" "}
            <code className="rounded bg-white/10 px-1.5 py-0.5 text-[11px]">npm run db:reset-rate-limits</code>
          </li>
        </ul>
      </LegalSection>

      <LegalSection title="สมัครสมาชิกไม่ได้">
        <p>
          อีเมลหรือ username อาจถูกใช้ไปแล้ว — ลองใช้อีเมลอื่น หรือเข้าสู่ระบบด้วยบัญชีเดิม
          ถ้าลืมรหัสผ่าน ฟีเจอร์รีเซ็ตรหัสผ่านจะเปิดให้ใช้ในเฟสถัดไป
        </p>
      </LegalSection>

      <LegalSection title="ยังไม่ได้รับอีเมลยืนยัน">
        <p>
          เวอร์ชันนี้ยังไม่เชื่อมต่อผู้ให้บริการอีเมล — ลิงก์ยืนยันจะแสดงบนหน้าสมัครสมาชิก
          และถูกบันทึกใน log ของเซิร์ฟเวอร์ (`[auth] verification link for …`)
        </p>
      </LegalSection>

      <LegalSection title="ติดต่อทีมงาน">
        <p>
          อีเมล: <span className="text-paper">support@divaparadises.com</span> · เปิดทำการ จ.–ศ. 10:00–18:00 (ICT)
        </p>
        <p className="text-[12px] text-muted/70">
          หมายเหตุ: กล่องอีเมลนี้จะเปิดใช้งานจริงเมื่อตั้งค่า email provider ในPhase ถัดไป
        </p>
      </LegalSection>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/login"
          className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand via-brand-soft to-brand px-5 py-2.5 text-sm font-medium text-ink transition hover:brightness-110"
        >
          ไปหน้าเข้าสู่ระบบ
        </Link>
        <Link
          href="/register"
          className="inline-flex items-center justify-center rounded-xl border border-line bg-surface/60 px-5 py-2.5 text-sm text-paper transition hover:border-brand/50"
        >
          สมัครสมาชิก
        </Link>
      </div>
    </LegalPage>
  );
}
