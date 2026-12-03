# PROJECT CANON — Divaparadises.com

> ไฟล์นี้เป็น **ข้อกำหนดกลาง (canon)** ของโปรเจกต์ ใช้เป็นจุดอ้างอิงก่อนเริ่มงาน
> รายละเอียดทั้งหมด **ไม่คัดลอกมาซ้ำ** ให้อ่านจากแหล่งจริงตามลิงก์ด้านล่าง

---

## 1) ตัวตนของโปรเจกต์

| รายการ | ค่า |
|---|---|
| ชื่อ | DIVAPARADISES.COM |
| ลักษณะ | Creative Universe Platform — นิยาย · เพลง · คอมมูนิตี้ · กระเป๋าเงิน/ของขวัญ |
| รากโปรเจกต์ | `E:\Divaparadises` (monorepo: Turborepo + npm workspaces) |
| แอปหลัก | `apps/divaparadises-web` — Next.js 16 App Router · React 19 · TypeScript strict · Tailwind CSS v4 |
| แหล่งข้อมูลหลัก (ปัจจุบัน) | Supabase (`@supabase/ssr`) สำหรับ auth + `profiles` + `notes` |
| Deploy | Vercel (project `divaparadises-main`) + GitHub Actions |
| เจ้าของลิขสิทธิ์ | Sonya'z Grace Divaparadise · Divaparadises Records |

---

## 2) เอกสารที่ต้องอ่าน (แหล่งข้อมูลจริง)

| เอกสาร | ใช้ทำอะไร |
|---|---|
| [`README.md`](README.md) | โครงสร้างโปรเจกต์ · stack · สถานะรายส่วน · Changelog · Growth Log — **อ่านเท่านั้น ห้ามแก้** |
| [`PROJECT_ENVIRONMENT_RULES.md`](PROJECT_ENVIRONMENT_RULES.md) | สภาพแวดล้อมที่อนุญาต/ห้าม (Windows · ห้าม Docker/Podman/K8s · Prisma+PostgreSQL · Supabase · Vercel · GitHub) |
| [`AI_AGENT_RULES.md`](AI_AGENT_RULES.md) | ลำดับการอ่านก่อนเริ่มงานของ AI agent |
| [`AI_RULES.md`](AI_RULES.md) | กติกาการทำงานของ AI agent 7 ข้อ (อ่าน README อย่างเดียว · ห้ามเพิ่มไอเดีย · บันทึก work-log) |
| [`docs/dev-workflow.md`](docs/dev-workflow.md) | ขั้นตอนพัฒนา → quality gate → PR → CI/CD |
| [`docs/work-log.md`](docs/work-log.md) | บันทึกการทำงานของ agent (🧪 รอทดลอง / ✅ ผ่านแล้ว) |
| [`docs/supabase-audit.md`](docs/supabase-audit.md) | ผลตรวจ Supabase + การตัดสินใจ single source of truth |
| [`apps/divaparadises-web/AGENTS.md`](apps/divaparadises-web/AGENTS.md) | กติกาเฉพาะ Next.js เวอร์ชันนี้ (มี breaking changes) |

---

## 3) หลักสถาปัตยกรรมที่ตกลงไว้

1. **Server Component ก่อน** — ใช้ Client Component เฉพาะที่จำเป็น (interaction / browser API)
2. **แหล่งข้อมูลเดียวต่อเรื่อง** — ปัจจุบัน auth/profile/notes ใช้ Supabase; Prisma + PostgreSQL local เป็นเครื่องมือ dev (⏳ ยังไม่ผูก runtime)
3. **ไม่สร้างระบบซ้ำ** — ห้ามมีโฟลเดอร์/คอมโพเนนต์/โมเดลซ้ำกับที่มีอยู่ (ตาม `PROJECT_ENVIRONMENT_RULES.md`)
4. **ดีไซน์เป็นระบบ** — design tokens อยู่ใน `src/app/tailwind.css` (`@theme`) เป็นแหล่งเดียว; `tailwind.config.mts` เป็นชั้นเสริม
5. **Layout ระดับแพลตฟอร์ม** — footer/nav ที่ใช้ทุกหน้า ต้อง mount ที่ `src/app/layout.tsx` ไม่ประกาศซ้ำในแต่ละหน้า
6. **เนื้อหาที่แสดงผล** รวมศูนย์ที่ `src/lib/site-content.ts` (ข้อความ/ลิงก์/ข้อมูลหน้าแรก)

---

## 4) ป้ายสถานะ (ใช้ร่วมกับ README และ work-log)

| ป้าย | ความหมาย |
|---|---|
| ✅ | ทดลองใช้งานผ่านแล้ว และผู้ใช้ยืนยัน |
| 🧪 | ทำเสร็จแล้ว รอการทดลองใช้งานจริง |
| ⏳ | วางแผน/เตรียมโครง/พักไว้ รอการพัฒนาในอนาคต |
| 🔒 | ความลับ ห้าม commit |

---

## 5) ขอบเขตที่ห้ามแตะโดยไม่มีคำสั่ง

- ระบบ auth / session / RLS
- production config (`vercel.json`, `.github/workflows/*`, `.env*`, secret ใด ๆ)
- schema ฐานข้อมูล และ migration ที่ apply แล้ว
- `README.md` (อ่านเท่านั้น)
- การ commit / merge / push / release

---

## 6) คำสั่งมาตรฐาน

ดูตารางคำสั่งทั้งหมดที่ [`README.md` หัวข้อ 4](README.md) และ [`docs/dev-workflow.md`](docs/dev-workflow.md)

| คำสั่ง | หน้าที่ |
|---|---|
| `npm run dev` | dev server (Turbopack) |
| `npm run lint` | ESLint |
| `npm run build` | production build |
| `npm run verify` | `db:validate` → `lint` → `build` → `tsc --noEmit` |
| `npm run supabase:check` | ตรวจการเชื่อมต่อ Supabase |
