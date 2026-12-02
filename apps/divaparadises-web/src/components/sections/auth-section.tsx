import { RegisterForm } from "@/components/auth/register-form";
import { SupabaseLoginForm } from "@/components/auth/supabase-login-form";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

/**
 * Auth section — แผง `#login` / `#register` บนหน้าแรก
 * ---------------------------------------------------------------------------
 * ใช้ Supabase Auth ทั้งคู่ (password / OAuth) เพื่อให้เป็นระบบเดียวกัน
 * - `#login`    → `SupabaseLoginForm`
 * - `#register` → `RegisterForm`
 */
export function AuthSection() {
  return (
    <section
      id="auth"
      className="relative scroll-mt-24 overflow-hidden border-t border-white/5 px-5 py-20 sm:px-8 sm:py-24"
    >
      {/* แสงเรืองหลัง section */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-brand/10 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl">
        <Reveal>
          <SectionHeading
            eyebrow="Account"
            title="เข้าสู่ระบบ หรือสร้างจักรวาลของคุณ"
            description="บัญชีเดียวใช้ได้ทั้งการอ่านนิยาย ฟังเพลง และสร้างสรรค์งาน — เลือกด้านที่คุณต้องการ"
            align="center"
          />
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-6">
          <Reveal index={1}>
            <div id="login" className="flex scroll-mt-28 flex-col gap-6">
              <div className="flex flex-col gap-2">
                <p className="text-[10px] uppercase tracking-[0.4em] text-brand-soft">Sign in</p>
                <h3 className="text-xl font-semibold tracking-tight text-paper sm:text-2xl">
                  เข้าสู่ระบบ
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  เข้าสู่จักรวาลของนักสร้างสรรค์ — เลือกช่องทางที่คุณสะดวก
                </p>
              </div>

              <SupabaseLoginForm />
            </div>
          </Reveal>

          <Reveal index={2}>
            <div id="register" className="flex scroll-mt-28 flex-col gap-6">
              <div className="flex flex-col gap-2">
                <p className="text-[10px] uppercase tracking-[0.4em] text-brand-soft">
                  Create account
                </p>
                <h3 className="text-xl font-semibold tracking-tight text-paper sm:text-2xl">
                  เปิดจักรวาลของคุณ
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  สมัครสมาชิกเพื่อเริ่มอ่าน/ฟัง และสร้างสรรค์งานของคุณ
                </p>
              </div>

              <RegisterForm />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}