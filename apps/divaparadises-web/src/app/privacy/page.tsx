import { LegalPage, LegalSection, legalMetadata } from "@/components/layout/legal-page";

export const metadata = legalMetadata("Privacy Policy", "นโยบายความเป็นส่วนตัว Divaparadises");

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Privacy Policy"
      description="นโยบายความเป็นส่วนตัว — ข้อมูลใดที่เราเก็บ ใช้อย่างไร และคุณควบคุมได้แค่ไหน"
    >
      <LegalSection title="1. ข้อมูลที่เราเก็บ">
        <p>
          อีเมล ชื่อที่แสดง username เบอร์โทร (ถ้าให้) เพศ ประเทศ และรหัสผ่านที่เข้ารหัสแล้ว
          (scrypt) รวมถึงข้อมูลการใช้งานพื้นฐาน เช่น วันที่สมัครและเวลาที่เข้าใช้งานล่าสุด
        </p>
      </LegalSection>

      <LegalSection title="2. วัตถุประสงค์การใช้ข้อมูล">
        <p>
          ใช้เพื่อยืนยันตัวตน รักษาความปลอดภัยของบัญชี ป้องกันการใช้งานผิดปกติ
          และปรับปรุงประสบการณ์การใช้งานแพลตฟอร์ม
        </p>
      </LegalSection>

      <LegalSection title="3. การเปิดเผยข้อมูล">
        <p>
          เราไม่ขายข้อมูลส่วนบุคคลของคุณให้บุคคลที่สาม
          และจะเปิดเผยเฉพาะเมื่อกฎหมายกำหนดหรือได้รับความยินยอมจากคุณ
        </p>
      </LegalSection>

      <LegalSection title="4. สิทธิของเจ้าของข้อมูล">
        <p>
          คุณสามารถขอดู แก้ไข หรือลบบัญชี/ข้อมูลส่วนบุคคลได้ผ่านหน้าตั้งค่าหรือติดต่อทีมสนับสนุน
          (หน้าจัดการข้อมูลจะเปิดให้ใช้ในเฟสถัดไป)
        </p>
      </LegalSection>

      <LegalSection title="5. Cookies">
        <p>
          เราใช้ cookie สำหรับ session การเข้าสู่ระบบเท่านั้น (httpOnly, sameSite=lax)
          โดยไม่ใช้เพื่อการโฆษณา
        </p>
      </LegalSection>

      <p className="text-[12px] text-muted/70">
        เอกสารนี้เป็นฉบับร่างสำหรับการพัฒนา — ก่อนเปิดให้บริการจริงควรได้รับการตรวจทานโดยผู้เชี่ยวชาญกฎหมาย
      </p>
    </LegalPage>
  );
}
