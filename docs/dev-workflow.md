# Development Workflow — Divaparadises

> อัปเดต **2026-12-02** · ใช้กับ monorepo `E:\Divaparadises` (Turborepo + npm workspaces)

เอกสารนี้สรุป **ขั้นตอนทำงานมาตรฐาน** ตั้งแต่พัฒนาในเครื่อง → ตรวจสอบ → PR → CI → deploy
อ้างอิงเพิ่มเติม: [`../PROJECT_ENVIRONMENT_RULES.md`](../PROJECT_ENVIRONMENT_RULES.md) ·
[`../AI_AGENT_RULES.md`](../AI_AGENT_RULES.md) ·
[`vercel-pipeline.md`](vercel-pipeline.md) · [`branch-protection.md`](branch-protection.md) ·
[`auth-testing.md`](auth-testing.md)

---

## 1) ภาพรวมโครงสร้าง

| ส่วน | ค่า |
|---|---|
| Root | `E:\Divaparadises` (Turborepo `turbo.json` + workspaces `apps/*`) |
| แอปหลัก | `apps/divaparadises-web` — Next.js 16 · React 19 · TypeScript 6 (strict) · Tailwind v4 |
| ฐานข้อมูล | PostgreSQL 18.4 local (`localhost:5432` / `divaparadises_db`) ผ่าน Prisma 7.10.1 |
| Supabase | โปรเจกต์ `otexdelnzlfzaqvjnbkt` (ยังไม่ต่อกับแอป — ดู [`supabase-audit.md`](supabase-audit.md)) |
| CI | `.github/workflows/ci.yml` — job `verify` + `prisma` |
| Deploy | Vercel (root directory `apps/divaparadises-web`) |

---

## 2) Git branching

- `main` = โค้ดที่ผ่าน CI และ deploy แล้วเท่านั้น
- ทุกงานเปิด branch ใหม่: `feat/<ชื่อ>`, `fix/<ชื่อ>`, `chore/<ชื่อ>`, `docs/<ชื่อ>`
- เปิด Pull Request เข้า `main` เสมอ **ห้าม push ตรงเข้า `main`**
- ตรวจ `git status` ก่อนเริ่มงานและก่อน commit ทุกครั้ง

```powershell
git -C E:\Divaparadises status --short
git -C E:\Divaparadises switch -c feat/<ชื่อฟีเจอร์>
```

> ⚠️ ห้าม commit / merge / push ด้วยตัวเองโดยไม่ได้รับคำสั่งจากผู้ใช้ (ตาม `CLINE_MASTER.md`)

---

## 3) เริ่มงานในเครื่อง

```powershell
# 1) เปิด PostgreSQL (portable — ไม่มี Windows service)
E:\Divaparadises\database\PostgreSQL\start-postgres.cmd
E:\Divaparadises\database\PostgreSQL\status-postgres.cmd

# 2) ตรวจสถานะ DB / migration
Set-Location E:\Divaparadises\apps\divaparadises-web
npm run db:status

# 3) รันแอป
npm run dev            # http://localhost:3000
```

> ⚠️ หลังรีบูตเครื่องต้องรัน `start-postgres.cmd` เอง (ดูคู่มือใน [`postgresql-setup.md`](postgresql-setup.md))

---

## 4) เปลี่ยน database schema

ลำดับที่ถูกต้อง (แก้ `prisma/schema.prisma` ก่อนเสมอ):

| ขั้น | คำสั่ง | หมายเหตุ |
|---|---|---|
| 1 | `npm run db:validate` | ตรวจ schema ถูกต้อง |
| 2 | `npm run db:migrate -- --name <ชื่อ>` | สร้าง + apply migration (คอมมิตไฟล์ใน `prisma/migrations/`) |
| 3 | `npm run db:generate` | **จำเป็น** ให้ client มี model ใหม่ก่อนใช้ `db:seed` |
| 4 | `npm run db:seed` | idempotent (upsert) — ทำซ้ำได้ |

- ห้ามใช้ `db:push` กับงานที่ต้องเก็บ migration history
- ห้าม `DROP` / ลบข้อมูล / เปลี่ยนชื่อ field สำคัญโดยไม่ได้รับอนุมัติ

---

## 5) Quality gate ก่อน commit

รันที่ `apps/divaparadises-web` — ใช้คำสั่งเดียวจบ:

```powershell
npm run verify
```

`verify` รันตามลำดับนี้ (หยุดทันทีถ้าขั้นใดล้มเหลว):

| ลำดับ | ขั้น | เหตุผล |
|---|---|---|
| 1 | `npm run db:validate` | ตรวจ `prisma/schema.prisma` ถูกต้อง |
| 2 | `npm run lint` | ESLint |
| 3 | `npm run build` | Next 16 เขียน type ลง `.next/types` |
| 4 | `tsc --noEmit` | ต้องรันหลัง build (ถ้ารันก่อนจะ error เพราะไม่มี `.next/types`) |

ถ้าต้องการรันแยกทีละขั้น:

```powershell
npm run db:validate
npm run lint
npm run build
npx tsc --noEmit
```

ถ้างานนั้นแตะ auth / session / rate limit ให้รันเพิ่ม:

```powershell
.\scripts\auth-smoke.ps1                                  # dev :3000
.\scripts\auth-smoke.ps1 -BaseUrl http://localhost:3137   # prod build
```

เกณฑ์ผ่าน: ทุกคำสั่ง `exit 0` และ smoke test ผ่านทั้งชุด (ดูตารางเคสใน [`auth-testing.md`](auth-testing.md))

---

## 6) Pull Request และ CI/CD

| ขั้น | ใครทำ | รายละเอียด |
|---|---|---|
| 1 | คุณ | push branch + เปิด PR เข้า `main` |
| 2 | GitHub Actions | `ci.yml` รัน `verify` (lint → build → tsc) และ `prisma` (db:validate) |
| 3 | คุณ | merge เมื่อ CI เขียวและ review ผ่าน |
| 4 | GitHub Actions | `deploy-after-ci.yml` deploy production อัตโนมัติเมื่อ CI บน `main` ผ่าน |
| 5 | คุณ (ทางเลือก) | `vercel-deploy.yml` (manual) สำหรับ preview ก่อน production |

- ใช้ placeholder env ใน CI เท่านั้น ห้ามใส่ secret จริงใน workflow
- CI ยังไม่มี step test เพราะโปรเจกต์ยังไม่มี test runner (มีแต่ `scripts/auth-smoke.ps1` ที่ต้องมีเซิร์ฟเวอร์ + DB)
- หลัง deploy ตรวจ URL ใน GitHub Step Summary ของ run ที่ deploy
- อ่านเพิ่มที่ [`vercel-pipeline.md`](vercel-pipeline.md)

---

## 7) ขั้นตอนทำงานร่วมกับ AI agent

ตาม `AI_AGENT_RULES.md`, `AI_RULES.md`, `PROJECT_CANON.md` และ `CLINE_MASTER.md` ทุกงานต้อง:

0. **Read** — อ่าน `README.md` (อ่านเท่านั้น) · `PROJECT_ENVIRONMENT_RULES.md` · `PROJECT_CANON.md` · `AI_RULES.md` · `docs/work-log.md` และตรวจ `git status` ก่อนเริ่ม
1. **Analysis** — สถานะปัจจุบัน · ปัญหา · ความเสี่ยง · dependency
2. **Plan** — ไฟล์ที่จะแก้ · ผลกระทบ · แผนทดสอบ
3. **Approval** — งานใหญ่ (ย้าย auth, เปลี่ยน schema, เปลี่ยนสถาปัตยกรรมข้อมูล) ต้องรออนุมัติ
4. **Implement** — แก้ขั้นต่ำ ไม่ refactor เกินจำเป็น ไม่ duplicate ระบบ/โฟลเดอร์/คอมโพเนนต์/model
5. **Validate** — ข้อ 5 ข้างบน
6. **Log** — อ่าน [`work-log.md`](work-log.md) ก่อนเริ่มงาน และ **เพิ่มบันทึกใหม่ต่อท้าย (append-only) ทันทีเมื่อจบงาน ไม่ต้องรอคำสั่ง** · ห้ามแก้/ลบรายการเดิม · ยืนยันแล้วให้เพิ่มบันทึกใหม่ว่า "✅ ยืนยันแล้ว"
7. **Commit / PR** — เฉพาะเมื่อผู้ใช้สั่ง · `README.md` **อ่านอย่างเดียว** จะแก้/เพิ่ม/บันทึกได้เมื่อได้คำสั่ง **"อนุมัติ"** เท่านั้น

---

## 8) ข้อควรระวังที่ต้องทราบ

| เรื่อง | สถานะ |
|---|---|
| Auto deploy production ทุกครั้งที่ `main` ผ่าน CI | เปิดอยู่ — ตรวจสอบว่าเหมาะสมกับทีมหรือไม่ |
| Branch protection บน `main` | ใช้ไม่ได้ (private repo + GitHub Free) → พึ่ง soft gate จาก `deploy-after-ci.yml` |
| Test suite อัตโนมัติ | ยังไม่มี script `test` — มี smoke script เท่านั้น |
| Lockfile | ใช้ไฟล์เดียว `apps/divaparadises-web/package-lock.json` (CI + Vercel ใช้ตัวนี้) · root `package-lock.json` ถูก `.gitignore` ไว้แล้ว → ติดตั้งที่ root ให้ใช้ `npm install` (ไม่ใช่ `npm ci`) |
| แหล่งข้อมูลขนานกัน | local Prisma/PostgreSQL vs Supabase — ต้องเลือก source of truth ก่อนงานใหญ่ |
| ไฟล์กฎที่อ้างถึงแต่ไม่มี | `PROJECT_CANON.md`, `AI_RULES.md` |
| ไฟล์แปลกที่ root | `.c.txt` (untracked) — ตรวจสอบก่อนลบ/ignore |

---

## 9) คำสั่งที่ใช้บ่อย

| คำสั่ง | หน้าที่ |
|---|---|
| `npm run verify` | รวมทุกขั้น: db:validate → lint → build → tsc |
| `npm run dev` | dev server (Turbopack) |
| `npm run build` / `npm run start` | production build / รัน build |
| `npm run lint` | ESLint |
| `npm run db:validate` / `db:generate` / `db:status` | ตรวจ schema / generate client / ดู migration |
| `npm run db:migrate -- --name <ชื่อ>` | สร้าง + apply migration |
| `npm run db:seed` | seed ข้อมูลเริ่มต้น (idempotent) |
| `npm run db:studio` | เปิด Prisma Studio |
| `npm run db:reset-rate-limits` | ล้าง rate limit (พัฒนา) |
| `npm run supabase:check` | ตรวจ Supabase (storage/auth) |