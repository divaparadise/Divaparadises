import { LegalPage, LegalSection, legalMetadata } from "@/components/layout/legal-page";

export const metadata = legalMetadata("Terms of Service", "ข้อกำหนดการใช้งาน Divaparadises");

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="Legal"
      title="Terms of Service"
      description="ข้อกำหนดการใช้งานแพลตฟอร์ม DIVAPARADISES (ฉบับร่าง — ปรับปรุงล่าสุด 2 ธันวาคม 2026)"
    >
      <LegalSection title="1. การใช้งานบัญชี">
        <p>
          ผู้ใช้ต้องให้ข้อมูลที่ถูกต้องในการสมัคร และรับผิดชอบการรักษารหัสผ่านของตนเอง
          ห้ามใช้บัญชีร่วมกันหรือให้ผู้อื่นเข้าถึงบัญชีโดยไม่ได้รับอนุญาต
        </p>
      </LegalSection>

      <LegalSection title="2. เนื้อหาและลิขสิทธิ์">
        <p>
          เนื้อหาที่เผยแพร่บนแพลตฟอร์ม (นิยาย เพลง ภาพ) เป็นลิขสิทธิ์ของเจ้าของผลงานนั้น ๆ
          ผู้ใช้ต้องไม่คัดลอกหรือเผยแพร่ซ้ำโดยไม่ได้รับอนุญาต
        </p>
      </LegalSection>

      <LegalSection title="3. พฤติกรรมที่ไม่อนุญาต">
        <p>
          ห้ามเผยแพร่เนื้อหาผิดกฎหมาย คุกคาม หรือละเมิดสิทธิผู้อื่น
          แพลตฟอร์มขอสงวนสิทธิ์ระงับบัญชีที่ฝ่าฝืนข้อกำหนด
        </p>
      </LegalSection>

      <LegalSection title="4. การเปลี่ยนแปลงข้อกำหนด">
        <p>
          เราอาจปรับปรุงข้อกำหนดนี้เป็นครั้งคราว และจะแจ้งให้ทราบผ่านหน้าเว็บ
          การใช้งานต่อหลังการเปลี่ยนแปลงถือว่ายอมรับข้อกำหนดใหม่
        </p>
      </LegalSection>

      <p className="text-[12px] text-muted/70">
        เอกสารนี้เป็นฉบับร่างสำหรับการพัฒนา — ก่อนเปิดให้บริการจริงควรได้รับการตรวจทานโดยผู้เชี่ยวชาญกฎหมาย
      </p>
    </LegalPage>
  );
}
