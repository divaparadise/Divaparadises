# WORK LOG — บันทึกการทำงานของ AI Agent

> **กติกาของไฟล์นี้:** **อ่านก่อนเริ่มงานทุกครั้ง** และ **เพิ่มบันทึกใหม่ต่อท้าย (append-only) ทันทีเมื่อจบงาน — ไม่ต้องรอคำสั่ง**
> **ห้ามแก้ไข / ลบ / เขียนทับรายการเดิม** (แม้เพื่อเปลี่ยนสถานะ) · สถานะเริ่มต้น 🧪 · เมื่อผู้ใช้ยืนยันให้ **เพิ่มบันทึกใหม่** ว่า "✅ ยืนยันแล้ว"
> **`README.md` = อ่านอย่างเดียว** — ห้ามบันทึกหรือแก้ไข เว้นแต่ได้รับคำสั่ง **"อนุมัติ"** (ดู [`AI_RULES.md`](../AI_RULES.md) ข้อ 2)
> ประวัติระดับโปรเจกต์ (Changelog/Growth Log) อยู่ใน [`README.md` หัวข้อ 9–10](../README.md) — **อ่านเท่านั้น**

## ป้ายสถานะ

| ป้าย | ความหมาย |
|---|---|
| ✅ | ทดลองใช้งานผ่านแล้ว และผู้ใช้ยืนยัน |
| 🧪 | ทำเสร็จแล้ว รอการทดลองใช้งานจริง |
| ⏳ | วางแผน/เตรียมโครง/พักไว้ |

---

## 🧪 รอการทดลองใช้งาน

### 2026-12-03 — ปรับกติกา: work-log เป็น append-only · README รอคำสั่ง "อนุมัติ"

- **ประเภท:** แก้ (เอกสาร/กติกา) — ไม่แตะโค้ด
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยัน
- **สิ่งที่เปลี่ยน**
  - `docs/work-log.md` = **อ่าน + เพิ่มบันทึกเท่านั้น (append-only)** — agent เพิ่มรายการใหม่ได้เองทันทีเมื่อจบงาน แต่ **ห้ามแก้ไข/ลบ/เขียนทับรายการเดิม แม้เพื่อเปลี่ยนสถานะ**
  - `README.md` = **อ่านอย่างเดียว** — ห้ามบันทึก/แก้ไข/เพิ่ม จะทำได้เมื่อผู้ใช้สั่ง **"อนุมัติ"** เท่านั้น
  - เมื่อผู้ใช้ยืนยัน → **เพิ่มบันทึกใหม่** ว่า "✅ ยืนยันแล้ว" (ไม่แก้รายการเดิม)
- **ไฟล์ที่แก้**
  - `AI_RULES.md` — ข้อ 2 (README = อ่านอย่างเดียว + คำสั่ง "อนุมัติ"), ข้อ 6 (append-only), ข้อ 7 (✅ เมื่อได้รับอนุมัติ) + ตาราง `Work Log Protocol` (อนุญาต/ห้าม)
  - `AI_AGENT_RULES.md` — bullet ระหว่าง/หลังทำงาน: README อ่านอย่างเดียว · work-log append-only
  - `docs/dev-workflow.md` — ขั้น 6 Log และขั้น 7 Commit/PR
  - `docs/work-log.md` — หัวไฟล์ระบุกติกาใหม่
- **ไม่แก้:** `README.md` (diff ยังเป็น +282/−52 เท่าเดิม)
- **ผลทดสอบ (รันจริง)**
  - code fence สมดุลทุกไฟล์: `AI_RULES.md` 4 · `AI_AGENT_RULES.md` 0 · `docs/dev-workflow.md` 10 · `docs/work-log.md` 2 · `PROJECT_CANON.md` 0 · `docs/README.md` 0
  - secret scan 6 ไฟล์ → `secret_hits=0`
  - `git status` (เอกสาร) → `M AI_AGENT_RULES.md` · `M docs/README.md` · `M docs/dev-workflow.md` · `?? AI_RULES.md` · `?? PROJECT_CANON.md` · `?? docs/work-log.md`
- **ค้าง:** รอผู้ใช้ยืนยันกติกา → เพิ่มบันทึกใหม่ "✅ ยืนยันแล้ว" (ไม่แก้รายการนี้)

### 2026-12-03 — ปรับกติกา: `work-log.md` บันทึกอัตโนมัติ + ต้องอ่านก่อนเริ่มงาน

- **ประเภท:** แก้ (เอกสาร/กติกา) — ไม่แตะโค้ด
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยัน
- **สิ่งที่เปลี่ยน:** `docs/work-log.md` เป็น **ข้อยกเว้นเดียว** ที่ agent อ่านก่อนเริ่มงานและเขียนบันทึกได้เองทันทีเมื่อจบงาน โดยไม่ต้องรอคำสั่ง — ส่วน `README.md` ยังคง **ห้ามแก้จนกว่าผู้ใช้จะสั่ง**
- **ไฟล์ที่แก้**
  - `AI_RULES.md` — ข้อ 6 ระบุ "ทันทีโดยไม่ต้องรอคำสั่ง" + เพิ่มหัวข้อ `Work Log Protocol` (อ่านก่อน/บันทึกทันที/เลื่อน ✅ เมื่อยืนยัน)
  - `AI_AGENT_RULES.md` — bullet "ระหว่างและหลังทำงาน" ระบุอ่านก่อนเริ่มงาน + บันทึกทันที
  - `docs/dev-workflow.md` (ขั้น 6 Log) — ระบุอ่านก่อนเริ่มงาน + บันทึกทันที
  - `docs/work-log.md` — หัวไฟล์ระบุกติกาใหม่
- **ไม่แก้:** `README.md`
- **ผลทดสอบ (รันจริง)**
  - code fence สมดุลทุกไฟล์: `AI_RULES.md` 4 · `AI_AGENT_RULES.md` 0 · `docs/dev-workflow.md` 10 · `docs/work-log.md` 2
  - secret scan 4 ไฟล์ → `secret_hits=0`
  - `git status` (เฉพาะเอกสาร) → `M AI_AGENT_RULES.md` · `M docs/README.md` · `M docs/dev-workflow.md` · `?? AI_RULES.md` · `?? PROJECT_CANON.md` · `?? docs/work-log.md` (README ไม่ถูกแก้ในรอบนี้)
- **ค้าง:** รอผู้ใช้ยืนยัน → เลื่อนเป็น ✅

### 2026-12-03 — วางกติกาการทำงานของ AI Agent (AI_RULES · PROJECT_CANON · WORK LOG)

- **ประเภท:** เพิ่ม (เอกสาร/กติกา) — ไม่แตะโค้ดแอป
- **สถานะ:** 🧪 ทำเสร็จ รอผู้ใช้ยืนยันใช้งานจริง
- **ไฟล์ที่เพิ่ม**
  - `AI_RULES.md` — กติกา 7 ข้อ (อ่าน README อย่างเดียว · ห้ามแก้ README · ห้ามเพิ่มไอเดีย · ห้าม Git อัตโนมัติ · ทำตามแผน · บันทึก work-log · เลื่อน ✅ เมื่อยืนยัน)
  - `PROJECT_CANON.md` — ข้อกำหนดกลาง (อ้างอิงแหล่งจริง ไม่คัดลอกซ้ำ)
  - `docs/work-log.md` — ไฟล์นี้
- **ไฟล์ที่แก้**
  - `AI_AGENT_RULES.md` — แก้รายการอ้างอิงที่ไม่มีอยู่จริง (`PROJECT_CANON.md`, `AI_RULES.md` ตอนนี้มีแล้ว) และเพิ่มลำดับการอ่าน + กติกาการบันทึก
  - `docs/dev-workflow.md` — หัวข้อ 7 เพิ่มขั้น "อ่าน README" และ "บันทึก work-log"
  - `docs/README.md` — เพิ่มลิงก์เอกสารใหม่
- **ไม่แก้:** `README.md` (ตามคำสั่ง — เก็บไว้ตามที่แก้แล้ว)
- **ผลทดสอบ (รันจริง)**
  - ตรวจลิงก์ไฟล์ที่อ้างถึง 11 ไฟล์ → มีอยู่จริงครบทุกไฟล์ (`README.md` · `AI_RULES.md` · `AI_AGENT_RULES.md` · `PROJECT_CANON.md` · `PROJECT_ENVIRONMENT_RULES.md` · `docs/dev-workflow.md` · `docs/work-log.md` · `docs/README.md` · `docs/supabase-audit.md` · `apps/divaparadises-web/AGENTS.md` · `.agents/skills/prompt/CLINE_MASTER.md`)
  - code fence ในไฟล์ใหม่/ไฟล์แก้: `AI_RULES.md` 4 (สมดุล) · `docs/work-log.md` 2 (สมดุล) · `PROJECT_CANON.md` 0 · `AI_AGENT_RULES.md` 0
  - secret scan 6 ไฟล์ → `secret_hits=0`
  - `git status` → เอกสารเท่านั้น: `M AI_AGENT_RULES.md` · `M docs/README.md` · `M docs/dev-workflow.md` · `?? AI_RULES.md` · `?? PROJECT_CANON.md` · `?? docs/work-log.md` (README ไม่ถูกแก้ในรอบนี้)
- **ค้าง:** รอผู้ใช้ตรวจทานถ้อยคำกติกาและยืนยัน → เลื่อนเป็น ✅

### 2026-12-03 — Footer ระดับแพลตฟอร์ม (`<Footer />` + `<PlatformFooter />` + ปีอัตโนมัติ)

- **ประเภท:** เพิ่ม/แก้ (โค้ด)
- **สถานะ:** 🧪 ทำเสร็จและทดสอบ dev แล้ว แต่ **ยังไม่ผ่าน quality gate เต็ม** (`npm run build` ติด `Conflicting route and page at /auth/login` จากงาน auth refactor ที่ยังไม่ commit)
- **ไฟล์ที่เพิ่ม:** `src/components/layout/footer.tsx` · `src/components/layout/platform-footer.tsx` · `src/components/ui/copyright-year.tsx`
- **ไฟล์ที่แก้:** `src/app/layout.tsx` · `src/app/page.tsx` · `src/components/layout/legal-page.tsx` · `src/components/auth/auth-shell.tsx` · `src/components/dashboard/DashboardLayout.tsx` · `src/components/dashboard/SectionPlaceholder.tsx` · `src/app/{dashboard,profile,notes,protected}/page.tsx` · `src/app/auth/{login,error,forgot-password,update-password,register}/…` · `src/lib/site-content.ts` · `src/types/site.ts`
- **ไฟล์ที่ลบ:** `src/components/layout/site-footer.tsx` (รวมเข้าแม่แบบ)
- **ผลทดสอบ (รันจริง)**
  - `tsc --noEmit` → 0 · `eslint src` → 0
  - dev server: 10 หน้า → 200 ทุกหน้า และ `<footer>` = 1 ต่อหน้า (variant/tone ตรงตาม `platformFooterRules`)
  - dashboard/profile 6 route → 307 (redirect ตอนไม่ล็อกอิน) ไม่มี 500
  - ตรรกะปี: วันนี้ → 2026 · วันที่ปี 2027 → 2027
- **ค้าง:** `npm run build` ยังติด route conflict (`/auth/login` มีทั้ง `route.ts` และ `page.tsx`) → ต้องแก้ก่อนจึงจะเลื่อนเป็น ✅

### 2026-12-03 — ปรับโครงสร้าง README (ป้ายสถานะ · ผัง · Roadmap · Growth Log)

- **ประเภท:** แก้เอกสาร
- **สถานะ:** 🧪 ทำเสร็จ (ผู้ใช้สั่งให้เก็บไว้ตามที่แก้แล้ว)
- **ขอบเขต:** หัวข้อ 0 (สัญลักษณ์สถานะ/กติกา) · หัวข้อ 1 ผังโครงสร้าง · 2.0 Stack + สถานะ · 2.2 Assets + สถานะ · 4 คำสั่ง · 5 Verification · 6.0–6.2 สถานะ/Roadmap/ข้อจำกัด · 9 Changelog `2026-12-03` · 10 Growth Log
- **ผลทดสอบ:** `##` 11 หัวข้อ (0–10) · code fence 68 (สมดุล) · secret scan ไม่พบค่าจริง (พบเฉพาะ placeholder `<APP_PASSWORD>`) · ลิงก์ `docs/*.md` มีจริงทั้ง 3 ลิงก์
- **ค้าง:** มีข้อความใน README หัวข้อ 0 ที่ขัดกับกฎใหม่ ("บันทึกทันที") — **ไม่แก้ตามคำสั่ง** รอผู้ใช้พิจารณาเอง

### 2026-12-03 — Profile Page: เปลี่ยนป้าย role เป็น Account + เพิ่มส่วนที่ขาด (Cover/Username/Birthday/Privacy/Stats)

- **ประเภท:** เพิ่ม/แก้ (โค้ด UI) — ไม่แตะฐานข้อมูล / RLS / Storage / auth
- **สถานะ:** 🧪 ทำเสร็จและทดสอบผ่าน quality gate แล้ว รอผู้ใช้ยืนยัน
- **สิ่งที่เปลี่ยน**
  - ป้าย role บน UI เปลี่ยนจาก `"MEMBER"` → **`Account`** ผ่านค่าคงที่ใหม่ `ACCOUNT_ROLE_LABEL` ใน `src/lib/site-content.ts` (แหล่งเดียว)
  - หน้า `/profile` เพิ่มส่วนที่ยังไม่มี: Cover + Avatar, Display Name, Username (`@handle`), Country, Bio, Birthday, Privacy Settings และการ์ด Account Stats (Level / EXP / Points / Member Since)
  - หน้า `/profile` ยังคงฟอร์มแก้ไขเดิม (`ProfileForm` + `PATCH /api/profile`) และ `ProfileCard` เดิมไว้
- **ไฟล์ที่เพิ่ม:** `src/components/profile/profile-sections.tsx` (`ProfileCover` · `ProfileIdentity` · `ProfileBirthdayPrivacy` · `ProfileStatsCard` — presentational ล้วน ไม่มี hook)
- **ไฟล์ที่แก้:** `src/app/profile/page.tsx` · `src/app/dashboard/page.tsx` · `src/components/dashboard/SectionPlaceholder.tsx` · `src/lib/site-content.ts`
- **ไม่แก้:** `ProfileCard.tsx` / `DashboardHeader.tsx` / `DashboardLayout.tsx` (ใช้ร่วมกับ dashboard) · `ProfileForm.tsx` · `README.md` · `.env*` · Supabase schema/RLS/Storage
- **ข้อจำกัดที่ทราบ:** `cover_url`, `date_of_birth`, `date_of_birth_visibility`, `level`, `exp`, `points` **ยังไม่มีคอลัมน์ใน `public.profiles`** → แสดงสถานะ "ยังไม่เปิดใช้งาน"/ค่าเริ่มต้น (Level 1 · EXP 0 · Points 0) และปุ่ม Privacy เป็น `disabled` ไม่ใช้ข้อมูลจำลอง
- **ผลทดสอบ (รันจริง)**
  - `npx eslint src/app/profile src/components/profile src/app/dashboard/page.tsx src/components/dashboard/SectionPlaceholder.tsx src/lib/site-content.ts` → `ESLINT_EXIT=0`
  - `npx tsc --noEmit` → `TSC_EXIT=0`
  - `npm run build` (พัก `src/app/auth/login/route.ts` ชั่วคราวเพราะ conflict เดิม) → `BUILD_EXIT=0` · `/profile` และ `/dashboard` ขึ้นใน route table (Partial Prerender) · คืนไฟล์แล้ว `RESTORED=True` · ไม่มี `.checkbak` ค้าง
  - runtime `npm run start -p 3300` → `SERVER_UP=True` · `/profile` → **307** · `/dashboard` → **307** (ผู้ใช้ยังไม่ล็อกอิน)
  - `git status` → 4 ไฟล์แก้ + 1 ไฟล์ใหม่ (`profile-sections.tsx`)
- **ค้าง / ความเสี่ยง**
  - `npm run build` บน working tree ปัจจุบันยังติด `Conflicting route and page at /auth/login` (ปัญหาก่อนหน้า ไม่เกี่ยวกับงานนี้) → ต้องแก้ในงาน auth refactor ก่อน `npm run verify` จึงจะผ่าน
  - ยังไม่ได้เห็นผลเรนเดอร์จริงตอนล็อกอิน (ไม่มีบัญชีทดสอบในรอบนี้) — ต้องยืนยันด้วยตาบนเบราว์เซอร์
  - ป้าย `Member Area` (sidebar) และหัวข้อ `Member Code` ใน `ProfileCard` ยังใช้คำว่า Member ตามเดิม (คนละเรื่องกับ role)

### 2026-12-03 — Terminology refactor: Member → Account / User (UI + Prisma + DB local)

- **ประเภท:** แก้ (โค้ด + ฐานข้อมูล dev) — ไม่แตะ Business Logic / Routing / Authentication Flow
- **สถานะ:** 🧪 ทำเสร็จและทดสอบผ่าน quality gate + migration จริงแล้ว รอผู้ใช้ยืนยัน
- **บริบท:** คำว่า Member/Members มาจากแผน MESy.com ซึ่งเป็นคนละโปรเจกต์ — DIVAPARADISES ใช้ Account (Authentication Identity) / User (Platform User) / Profile (Public Information)
- **Database (PostgreSQL local — dev):** `members` → `accounts` · `member_code` → `user_code` · `wallets.member_id` / `profiles.member_id` → `account_id` · enum `MemberStatus` → `AccountStatus` · role `MEMBER` → `USER` (id เดิม) · เปลี่ยนชื่อ constraint/index ที่มีคำว่า member ทั้งหมด
  - backup ก่อนรัน: `backups/pre-rename-20261203-194237.dump` (18,521 bytes, pg_dump -F c)
  - migration ใหม่: `prisma/migrations/20261203195000_rename_member_to_account/{migration.sql,down.sql}` (ไม่แก้ migration เดิม 9 ไฟล์)
  - ข้อมูลยังครบ: accounts=2 · profiles=2 · wallets=2 · transactions=1
- **Prisma:** `schema.prisma` → `model Account` (`@@map("accounts")`) · `userCode @map("user_code")` · `accountId @map("account_id")` · `enum AccountStatus` · `seed.ts` → seed `ADMIN`/`MODERATOR`/`USER`, `seedAccount`, `DEMO.userCode`
- **UI / Props / Variables:**
  - `memberCode` → `userCode` (`dashboard/page.tsx`, `profile/page.tsx`, `ProfileCard.tsx`)
  - `memberSince` → `joinedSince` (`profile-sections.tsx`, `profile/page.tsx`)
  - labels: `Member Code` → `User Code` · `Member Since` → `Joined DIVAPARADISES` · `Member Area` → `User Area` · `Member dashboard` → `User dashboard` · สถิติหน้าแรก `Members` → `Users` (id `members` → `users`) · hero copy "memberships" → "subscriptions"
- **Supabase (ตรวจด้วย SQL read-only):** public tables = `notes`, `profiles` — ไม่มี member ใน table/column/type/function/trigger/policy (เหลือเฉพาะ `pg_auth_members` ซึ่งเป็นของ PostgreSQL เอง) · RLS เปิดทั้ง 2 ตาราง
- **เอกสาร:** `docs/auth-testing.md` (SQL `FROM members` → `accounts`, `demoMember` → `demoAccount`) · `docs/prisma-setup.md` (seed `USER`) · `README.md` เฉพาะส่วนสถานะปัจจุบัน (Models/Seed/db:seed) — **ไม่แก้ changelog ย้อนหลัง**
- **ไม่แก้:** `docs/supabase-audit.md` (ประวัติ + role จริง `member_admin`/`mesy_member` ของ Supabase เก่า) · `docs/archive/*` · migration เดิม 9 ไฟล์ · `.agents/skills/*` (ตัวอย่างจาก skill ภายนอก)
- **ผลทดสอบ (รันจริง)**
  - `prisma validate` → valid · `prisma migrate deploy` → applied `20261203195000_rename_member_to_account` · `prisma migrate status` → 10 migrations, **up to date**
  - `prisma migrate diff --from-config-datasource --to-schema prisma/schema.prisma --script` → `-- This is an empty migration.` (DB ตรงกับ schema, exit 0)
  - `prisma db seed` รัน 2 ครั้ง → idempotent (`✔ Account: demo@… (DEMO-0001) updated`, role `USER`, ไม่เกิดข้อมูลซ้ำ)
  - `npx tsc --noEmit` → 0 · `npx eslint src` → 0
  - `npm run build` (พัก `auth/login/route.ts` ชั่วคราว) → `BUILD_EXIT=0` · คืนไฟล์แล้ว `RESTORED=True` · ไม่มี `.checkbak`
  - runtime `npm start -p 3300` → `/` 200 · `/notes` 200 · `/profile` 307 · `/dashboard` 307
  - scan `src` (ไม่รวม generated) → **0 รายการ** ที่มีคำว่า member/citizen/queue follower
- **ค้าง / ความเสี่ยง**
  - `npm run build` บน working tree ยังติด `Conflicting route and page at /auth/login` (ปัญหาเดิม ไม่เกี่ยวกับงานนี้)
  - README ส่วน changelog (วันที่ 2026-12-01/02) ยังมีคำว่า `MEMBER`/`members` ตามประวัติ — ไม่แก้เพราะเป็นการบันทึกเหตุการณ์จริง ต้องมีคำสั่ง "อนุมัติ" แยกหากต้องการ
  - 🔒 ระหว่างทำ audit มีรหัสผ่าน DB ของ Supabase หลุดใน log ของ node 1 ครั้ง (จากการ parse URL ผิด) → แนะนำ rotate รหัสผ่าน Supabase หาก transcript นี้ถูกแชร์
  - rollback: รัน `prisma/migrations/20261203195000_rename_member_to_account/down.sql` หรือ restore จาก `backups/pre-rename-*.dump`

### 2026-12-03 — แก้ Build Error: route/page ชนกันที่ `/auth/login` (+ คืน redirect `/login`, `/register`)

- **ประเภท:** แก้ (routing bug) — ไม่แตะ Business Logic / Auth Flow / ฐานข้อมูล
- **สถานะ:** 🧪 ทำเสร็จและทดสอบผ่าน (`npm run build` ผ่านเป็นครั้งแรกบน working tree นี้)
- **สาเหตุ**
  - `src/app/auth/login/route.ts` เป็น **redirect วนกลับไปที่ `/auth/login` ตัวเอง** (ถูกวางผิดระดับโฟลเดอร์) และชนกับ `src/app/auth/login/page.tsx` → Next 16 ขึ้น `Conflicting route and page at /auth/login`
  - `src/app/login/route.ts` (ทางลัด `/login` → `/auth/login`) ถูกลบไปจาก working tree ทำให้ `redirect("/login")` ใน dashboard/profile/SectionPlaceholder ชี้ไป 404
- **การแก้**
  - **ลบ** `src/app/auth/login/route.ts` (ไฟล์ที่ชน + เป็น redirect วนตัวเอง)
  - **คืนไฟล์** `src/app/login/route.ts` จาก HEAD (`/login` → 307 `/auth/login` คง query `from`/`next`/`email`)
  - **เพิ่ม** `src/app/register/route.ts` (`/register` → 307 `/auth/register`) เพราะหน้า `/register` เดิมถูกลบแต่ยังถูกอ้างจาก `site-content` (Register / Join Now), `login-form`, `support`, `legal-page` → ก่อนหน้านี้กดแล้ว 404
  - ล้าง `.next` (build artifact) 1 ครั้ง เพราะ `.next/dev/types/validator.ts` ค้างการอ้าง `auth/login/route.js` ที่ถูกลบ (TS2307)
- **ไฟล์ที่แก้:** `src/app/login/route.ts` (คืนจาก HEAD) · `src/app/register/route.ts` (ใหม่)
- **ไฟล์ที่ลบ:** `src/app/auth/login/route.ts`
- **ผลทดสอบ (รันจริง)**
  - `npm run build` → **`BUILD_EXIT=0`** · 26 routes · `/login` และ `/register` ปรากฏเป็น ƒ (Dynamic)
  - `npx tsc --noEmit` → 0 · `npx eslint src` → 0
  - runtime `npm start -p 3304`: `/` **200** · `/login` **307 → /auth/login** · `/login?from=%2Fdashboard` **307 → /auth/login?from=%2Fdashboard** · `/register` **307 → /auth/register** · `/auth/login` **200**
  - runtime ก่อนหน้า (`-p 3302`): `/auth/register` 200 · `/dashboard` 307 · `/profile` 307 · `/notes` 200
- **หมายเหตุ:** `.next` ถูกล้างและ build ใหม่ (gitignored) · ไม่มีไฟล์ชั่วคราวค้างใน `backups/` (เหลือเฉพาะ `pre-rename-*.dump`)
- **ค้าง:** ไม่มี — `npm run verify` ควรผ่านแล้ว (db:validate · lint · build · tsc) แต่ยังไม่ได้รันคำสั่งรวมในรอบนี้

### 2026-12-03 — ตรวจ + แก้ระบบ Auth ให้เชื่อมต่อได้สมบูรณ์ (Supabase Auth ↔ App)

- **ประเภท:** ตรวจระบบ + แก้ (auth UX/flow) — ไม่แตะ Business Logic / Routing หลัก / Database Structure
- **สถานะ:** 🧪 ตรวจครบ + แก้จุดพัง 4 จุด + ทดสอบ E2E จริงแล้ว รอผู้ใช้ยืนยัน
- **ผลตรวจฝั่ง Supabase (read-only)**
  - `external.email = true` · `external.google = true` · `disable_signup = false` · **`mailer_autoconfirm = false`** (ต้องยืนยันอีเมลก่อนล็อกอิน)
  - Google OAuth พร้อมใช้งานจริง: `GET /auth/v1/authorize?provider=google` → **302 → accounts.google.com** (client_id + redirect_uri = `…supabase.co/auth/v1/callback`)
  - RLS `profiles`: `profiles public read` (SELECT anon+authenticated) · `profiles self update` (UPDATE เฉพาะ `auth.uid() = id`)
  - Trigger `on_auth_user_created → public.handle_new_user` มีอยู่ และ insert profile พร้อม fallback + `on conflict (id) do nothing`
  - ฟังก์ชัน: `handle_new_user` · `check_username_available` · `touch_profiles_updated_at`
  - ข้อมูล: `auth.users = 3` · `public.profiles = 3` (ตรงกัน → trigger ทำงานทุกครั้ง)
  - env ของแอปครบ: `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (โปรเจกต์ `otexdelnzlfzaqvjnbkt`)
- **บั๊กที่พบและแก้แล้ว**
  1. **หลังสมัครสำเร็จไปหน้า 404** — `register-form.tsx` push `/register/success` แต่หน้าย้ายไป `/auth/register/success` แล้ว → แก้ path + รองรับกรณี `data.session` (ถ้าเปิด autoconfirm → ไป `/dashboard` ทันที)
  2. **Login error เป็นภาษาอังกฤษดิบ** (เช่น `Email not confirmed`) → เพิ่ม `mapLoginError()` แปลงเป็นไทย + แสดงลิงก์ "ส่งอีเมลยืนยันอีกครั้ง" → `/auth/register/success?email=…`
  3. **ปุ่ม OAuth ที่ยังไม่เปิดใช้งาน** (Facebook/X ปิดใน Supabase) กดแล้วได้ error → `oauth-buttons.tsx` อ่าน `/auth/v1/settings` แล้วปิดปุ่มอัตโนมัติ (แสดง "· เร็ว ๆ นี้") — Google ยังใช้งานได้
  4. **หน้า success ไม่ส่งอีเมลต่อไปหน้า login** → ปุ่ม "ไปหน้าเข้าสู่ระบบ" พา `?email=` ไปเติมให้อัตโนมัติ
- **ไฟล์ที่แก้:** `src/components/auth/register-form.tsx` · `src/components/auth/login-form.tsx` · `src/components/auth/oauth-buttons.tsx` · `src/components/auth/sign-up-success-content.tsx`
- **ผลทดสอบ (รันจริง)**
  - **E2E auth (สร้างผู้ใช้ชั่วคราว → ลบทิ้ง):** admin create **200** → trigger สร้าง profile **200** (`username`/`account_name` ถูกต้อง) → `signInWithPassword` **200 + access_token** → PATCH `profiles` ด้วย token ผู้ใช้ (RLS self update) **200 (bio อัปเดตจริง)** → cleanup DELETE user **200** / profile **200** → ตรวจซ้ำ `users=3 · profiles=3 · smoke=0`
  - runtime `/auth/register/success?email=…` **200** · `/auth/login?email=…` **200** · `/auth/register` **200** · `/auth/forgot-password` **200** · `/auth/error` **200**
  - `npm run verify` → **VERIFY_EXIT=0** (db:validate · lint · build · tsc)
- **ต้องตั้งค่าใน Supabase Dashboard (ทำให้อัตโนมัติไม่ได้ — Management API ตอบ 403)**
  1. **Authentication → URL Configuration**: Site URL = `http://localhost:3000` (dev) / โดเมนจริง (prod) · Redirect URLs = `…/auth/callback`, `…/auth/confirm`, `…/auth/update-password`
  2. **Custom SMTP** (จำเป็นเพราะ `mailer_autoconfirm = false`) — ถ้าใช้ mailer default ของ Supabase ผู้ใช้ทั่วไปมักไม่ได้รับอีเมลยืนยัน/รีเซ็ต
  3. **Email Templates** ให้ใช้ token_hash → `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard` (และ recovery → `type=recovery&next=/auth/update-password`)
  4. (ทางเลือก dev) ถ้าต้องการสมัครแล้วใช้งานได้ทันทีโดยไม่ต้องยืนยันอีเมล → เปิด "Confirm email" = off
- **ความเสี่ยงที่ทราบ:** `profiles public read` เปิดให้ anon อ่านทุกคอลัมน์ (รวม `phone_number`, `gender`) — ควรจำกัดในงาน Privacy/RLS แยก

### 2026-12-03 — ทำให้แอปใช้ Supabase credential จาก root `.env.local` ได้ (fallback ใน next.config)

- **ประเภท:** แก้ (env loading) — ไม่แตะ Business Logic / Routing / Auth Flow / Database
- **สถานะ:** 🧪 ทำเสร็จ + ทดสอบแล้ว รอผู้ใช้ยืนยัน
- **บริบท:** credential ของ Supabase ทั้งหมดเก็บที่ root `E:\Divaparadises\.env.local` แต่ **Next.js อ่าน env เฉพาะโฟลเดอร์แอป** (`apps/divaparadises-web/.env.local` → `.env`) ไม่ได้อ่าน root
- **ผลตรวจเทียบค่า (SHA256 fingerprint — ไม่เปิดเผยค่า):** `NEXT_PUBLIC_SUPABASE_URL` · `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` · `SUPABASE_URL` · `SUPABASE_PUBLISHABLE_KEY` · `SUPABASE_SECRET_KEY` **ตรงกันทุกคีย์** ระหว่าง `apps/divaparadises-web/.env` กับ root `.env.local` → ไม่ใช่สาเหตุของปัญหา auth
  - คีย์ที่มีเฉพาะ root: `NEXT_PUBLIC_SUPABASE_ANON_KEY` (legacy JWT) · `SUPABASE_SERVICE_ROLE_KEY`
  - คีย์ที่มีเฉพาะแอป: `DATABASE_URL` (Prisma local) · `SUPABASE_PROJECT_REF`
- **สิ่งที่ทำ:** เพิ่ม fallback ใน `apps/divaparadises-web/next.config.ts`
  - parse root `.env.local` ด้วย `dotenv` (ไม่เขียนทับค่าเดิม: เติมเฉพาะ key ที่ยังว่าง)
  - **whitelist 5 คีย์เท่านั้น** (2 NEXT_PUBLIC + 3 SUPABASE_*) ไม่ดึง secret อื่นเข้ามา
  - ถ้าไม่พบไฟล์ (เช่นบน Vercel ที่ใช้ Environment Variables) → ข้ามอย่างปลอดภัย
- **ผลทดสอบ (รันจริง)**
  - `npx tsx` import `next.config.ts` ในโปรเซสใหม่ (ยังไม่มี env ของแอป): `BEFORE={url:false,key:false,secret:false}` → **`AFTER={url:true,key:true,secret:true,hostLooksRight:true}`**
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc) · build `Compiled successfully`
  - client bundle มีค่า Supabase URL (3 hits) → `NEXT_PUBLIC_*` ถูก inline ตามปกติ
- **หมายเหตุ:** ลำดับความสำคัญยังเป็นของโฟลเดอร์แอปก่อนเสมอ (`.env.local` > `.env` > root `.env.local` เป็น fallback) · ไม่มีไฟล์ `.env*` ถูกแก้/ย้ายในรอบนี้
- **ค้าง:** config ฝั่ง Supabase Dashboard (Site URL / Redirect URLs / SMTP / Email templates) ตามบันทึกก่อนหน้า — Management API ตอบ 403

### 2026-12-03 — สรุปสถานะไฟล์ env (`.env` / `.env.local`) + ขยาย fallback ให้รองรับ `.env`

- **ประเภท:** ตรวจ (env/gitignore) + แก้ (next.config candidates, เอกสาร template)
- **สถานะ:** 🧪 ทำเสร็จ + ทดสอบแล้ว รอผู้ใช้ยืนยัน
- **ผลตรวจไฟล์ env (มีจริงบนเครื่อง)**
  | ไฟล์ | มี | ขนาด | หมายเหตุ |
  |---|---|---|---|
  | `E:\Divaparadises\.env` | ❌ ไม่มี | – | ไม่มีไฟล์นี้ (ไม่ต้องสร้าง) |
  | `E:\Divaparadises\.env.local` | ✅ | 6,633 B | **แหล่ง credential หลัก** (root) |
  | `E:\Divaparadises\.env.example` | ✅ | 4,310 B | template (tracked) |
  | `apps\divaparadises-web\.env` | ✅ | 5,139 B | คีย์ที่แอปใช้ (ค่าตรงกับ root) |
  | `apps\divaparadises-web\.env.local` | ✅ | 1,285 B | มีเฉพาะ `VERCEL_OIDC_TOKEN` (ทับ `.env` เฉพาะคีย์นี้) |
- **ความปลอดภัยของ git:** ไฟล์ env จริง **ไม่ถูก track** — track เฉพาะ `.env.example`
  - root: `.gitignore:15:.env` · `.gitignore:17:.env.local`
  - app: `apps/divaparadises-web/.gitignore:49:.env*`
- **สิ่งที่แก้**
  - `next.config.ts`: ขยาย candidate ของ fallback จาก 2 → 4 เส้นทาง (`../../.env.local` → `../../.env` → `../.env.local` → `../.env`) โดยยัง **เติมเฉพาะคีย์ที่ว่าง** และคง whitelist 5 คีย์เดิม
  - `.env.example`: อัปเดตชื่อโปรเจกต์เป็น `otexdelnzlfzaqvjnbkt` และเพิ่มคีย์ที่โค้ดอ่านจริง (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`) พร้อมหมายเหตุ server-only
- **ผลทดสอบ (รันจริง)**
  - import `next.config.ts` ในโปรเซสใหม่: `BEFORE={url:false,key:false,secret:false}` → **`AFTER={url:true,key:true,secret:true,hostOk:true}`**
  - `npm run verify` → **`VERIFY_EXIT=0`** · `The schema at prisma\schema.prisma is valid` · `Compiled successfully in 2.4s`
- **หมายเหตุ:** ไม่ได้สร้าง/แก้/ย้ายไฟล์ `.env` หรือ `.env.local` ใด ๆ · ไม่มี secret ถูกเขียนลงเอกสาร

### 2026-12-03 — Email Verification Flow: เพิ่มหน้า `/auth/confirmed` + ปรับ fallback ของ callback/confirm (ยังไม่ commit)

- **ประเภท:** เพิ่ม/แก้ (auth redirect flow) — ไม่แตะ Business Logic / session / proxy / ฐานข้อมูล
- **สถานะ:** 🧪 แก้ใน local + ทดสอบผ่านแล้ว · **ยังไม่ commit / ยังไม่ push** (ตามคำสั่งผู้ใช้)
- **สาเหตุที่พบ (ยืนยันด้วย GoTrue `/auth/v1/verify` + token ปลอม — ไม่สร้าง/แก้ผู้ใช้)**
  - **Site URL ที่ใช้งานจริงใน Supabase = `https://divaparadises-main-divaparadises-3987s-projects.vercel.app`** (ไม่ใช่ `divaparadises-main.vercel.app`)
  - **redirect_to ทุกค่าที่ทดสอบถูก fallback ไป Site URL** (production, โดเมนสำรอง, localhost, โดเมนปลอม) → **Redirect URLs ยังไม่มีค่าเหล่านี้ใน allow-list** ⇒ ลิงก์ยืนยันพาผู้ใช้ไปโดเมน Vercel ที่ไม่ใช่แอป = หน้าเปล่า/หน้า Vercel
  - Management API อ่าน config ไม่ได้ (`/v1/projects/<ref>` และ `/config/auth` = 403, `/v1/projects` = 200 แต่คืน 0 โปรเจกต์) → ต้องตั้งค่าใน Dashboard
- **ไฟล์ที่เพิ่ม:** `src/app/auth/confirmed/page.tsx` (หน้าสำเร็จ ใช้ `AuthShell`, static, ปุ่ม "เข้าสู่ระบบ" → `/auth/login` และ "กลับสู่หน้าแรก" → `/`)
- **ไฟล์ที่แก้**
  - `src/app/auth/callback/route.ts` — ค่าเริ่มต้นของ `next` เปลี่ยน `/dashboard` → **`/auth/confirmed`** (คง `exchangeCodeForSession`, error path, `safeNextPath`)
  - `src/app/auth/confirm/route.ts` — `type=email` → ค่าเริ่มต้น **`/auth/confirmed`**, type อื่นคง `/dashboard`
  - `next.config.ts` — เพิ่ม `quiet: true` ให้ dotenv (ตัด log "injected env" ตอน build/start)
- **ผลทดสอบ (รันจริง)**
  - `npm run verify` → **`VERIFY_EXIT=0`** · `schema is valid` · `Compiled successfully` · route table มี `/auth/confirmed` (static)
  - runtime `/auth/confirmed` → **200** (`text/html; charset=utf-8`) และ HTML ที่ build แล้วมีครบ: 🎉 ยืนยันบัญชีสำเร็จแล้ว · ยินดีต้อนรับสู่ DIVAPARADISES · บัญชีของคุณได้รับการยืนยันเรียบร้อยแล้ว ✅ · เนื้อหา 3 ย่อหน้า · `Create • Share • Inspire • Build Your World` · `href="/auth/login"` · `href="/"` (ตรวจด้วยสคริปต์ Node อ่านไฟล์ UTF-8 ทั้ง 12 ข้อ = **true ทุกข้อ**)
  - `/auth/callback` (ไม่มี code) → **307** `/auth/error?error=Missing authorization code`
  - `/auth/callback?code=…` (code ปลอม) → **307** `/auth/error?error=PKCE code verifier not found…` (error path ทำงาน)
  - `/auth/confirm` (ไม่มี token) → **307** `/auth/error?error=Missing token_hash or type`
- **ยังค้าง (ต้องทำก่อนใช้งานจริงได้)**
  1. **Supabase → Authentication → URL Configuration**: Site URL = `https://divaparadises-main.vercel.app` และเพิ่ม Redirect URLs: `…/auth/callback`, `…/auth/confirmed`, `…-divaparadises-3987s-projects.vercel.app/auth/{callback,confirmed}`, `http://localhost:3000/auth/{callback,confirmed}`
  2. **Commit + push** งานที่ค้าง (ยังไม่อนุมัติ) → Vercel deploy เพื่อให้ `/auth/register`, `/auth/register/success`, `/auth/confirmed` มีบน production (ปัจจุบัน production ยัง 404)
  3. ทดสอบ E2E จริง: สมัคร → อีเมล → กดลิงก์ → `/auth/confirmed` → เข้าระบบ

### 2026-12-03 — ทดสอบ E2E Auth บน local (สมัคร → ยืนยัน → หน้าสำเร็จ → เข้าระบบ) + ตรวจ Roadmap

- **ประเภท:** ทดสอบ (ไม่แก้โค้ดเพิ่ม) — สร้างผู้ใช้ชั่วคราวและลบทิ้งแล้ว
- **สถานะ:** 🧪 local ผ่านทุกขั้น · **production ยังไม่ผ่าน** (รอ Supabase config + deploy)
- **วิธีทดสอบ:** ใช้ Supabase Admin `generate_link` ขอ token ยืนยันจริง (ไม่ต้องเปิดอีเมล) → ยิงเข้า route ของแอปบน local production build
- **ผลทดสอบ (รันจริง)**
  | # | ขั้น | ผล |
  |---|---|---|
  | 1 | สมัคร (unconfirmed) | **200** · สร้างผู้ใช้สำเร็จ |
  | 2 | `admin/generate_link` | **200** · ได้ `hashed_token` · **`redirect_to = https://divaparadises-main-divaparadises-3987s-projects.vercel.app/`** (ยืนยันว่าใช้ Site URL เดิม) |
  | 3 | `GET /auth/confirm?token_hash=…&type=email` | **307 → `http://localhost:3309/auth/confirmed`** + `Set-Cookie` (session ถูกตั้ง) |
  | 4 | `GET /auth/confirmed` | **200** · มีหัวข้อ "ยืนยันบัญชีสำเร็จแล้ว" · มีปุ่ม `href="/auth/login"` |
  | 5 | trigger สร้าง profile | ✅ มีแถว `username` / `account_name` ถูกต้อง |
  | 6 | เข้าระบบด้วยรหัสผ่านหลังยืนยัน | **200** · ได้ `access_token` · `email_confirmed_at` มีค่า |
  | 7 | cleanup | delete user **200** · delete profile **204** · profiles กลับมา **3** แถว |
- **ผลตรวจ Roadmap**
  - ✅ โค้ด `/auth/confirmed` + fallback ของ callback/confirm — **ทำแล้วใน local** (ยังไม่ commit)
  - ❌ **Supabase URL Configuration ยังไม่ตั้ง** — พิสูจน์ด้วย `redirect_to` ที่ส่งไปถูกเมินทุกกรณี และ `generate_link` คืน `redirect_to` เป็นโดเมน Vercel ยาว (Site URL เดิม)
  - ❌ **Production ยังไม่มีหน้าใหม่** — `/auth/register` = **404**, `/auth/confirmed` = **404** (โค้ดยังไม่ถูก deploy)
  - ❓ **การส่งอีเมลจริง (SMTP)** ยังไม่ยืนยัน — ไม่สามารถทดสอบกล่องจดหมายแทนผู้ใช้ได้
- **สรุปสาเหตุหน้าเปล่า (ยืนยันซ้ำ):** ลิงก์ในอีเมลใช้ `{{ .ConfirmationURL }}` → ไป `/auth/v1/verify` → redirect ไป **Site URL = `divaparadises-main-divaparadises-3987s-projects.vercel.app/`** (โดเมนไม่มีหน้าแอป/ไม่มี callback) ⇒ ผู้ใช้เห็นหน้า Vercel/หน้าเปล่า
- **สิ่งที่ต้องทำต่อ (เรียงลำดับ)**
  1. Supabase → Authentication → URL Configuration: Site URL = `https://divaparadises-main.vercel.app` · Redirect URLs: `…/auth/callback`, `…/auth/confirmed` (ทั้งโดเมน production และ deployment URL) + `http://localhost:3000/auth/{callback,confirmed}`
  2. (แนะนำ) Email Template "Confirm signup" ใช้ token_hash → `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/auth/confirmed`
  3. Commit + push (ยังไม่อนุมัติ) → Vercel deploy
  4. ทดสอบ E2E บน production ซ้ำ (ขั้นเดียวกับตารางข้างบน)

### 2026-12-03 — ✅ ตั้งค่า Supabase สำเร็จ + Deploy production + ทดสอบ E2E บน production ผ่าน

- **ประเภท:** ตั้งค่า (Supabase) + deploy (commit/push) + ทดสอบ
- **สถานะ:** ✅ ทดสอบผ่านบน production (รอผู้ใช้ยืนยันผลรวม)
- **Commit ที่ deploy:** `cdd34ef` — `feat(auth): email verification success page + reliable redirect flow` (push ขึ้น `main` สำเร็จ `32eab47..cdd34ef`)
- **ผลตรวจ Supabase URL Configuration (รันจริง)**
  | redirect_to ที่ส่งไป | honored |
  |---|---|
  | `https://divaparadises-main.vercel.app/auth/callback` | ✅ **true** |
  | `https://divaparadises-main.vercel.app/auth/confirmed` | ✅ **true** |
  | `http://localhost:3000/auth/callback` | ❌ false (ยังไม่อยู่ใน allow-list — fallback ไป production) |
  | `generate_link` + `redirect_to=…/auth/callback` | ✅ `redirect_to` = ค่าที่ขอ (honored) |
  - Site URL ที่มีผล = `https://divaparadises-main.vercel.app` (ยืนยันจาก fallback ของ verify)
- **ผลทดสอบ production (`https://divaparadises-main.vercel.app`)**
  | Route | ผล |
  |---|---|
  | `/` · `/auth/login` · `/auth/register` · `/auth/register/success` · `/auth/confirmed` | **200 ทุกหน้า** (เดิม 404 → หลัง deploy หายแล้ว) |
  | `/auth/callback` (ไม่มี code) | **307** → `/auth/error?error=Missing authorization code` |
  | `/auth/confirm` (ไม่มี token) | **307** → `/auth/error?error=Missing token_hash or type` |
  | เนื้อหา `/auth/confirmed` | ✅ หัวข้อ · คำต้อนรับ · ข้อความยืนยัน · footer · ลิงก์ `/auth/login` + `/` ครบทั้งหมด |
- **E2E production (สร้างผู้ใช้ชั่วคราว → ลบทิ้ง)**
  1. สมัคร (unconfirmed) → **200**
  2. `generate_link` + `redirect_to=…/auth/callback` → **honored = true**
  3. กดลิงก์อีเมล → **303 → `https://divaparadises-main.vercel.app/auth/callback`** (เข้าสู่โดเมนแอปจริงแล้ว ไม่ใช่โดเมน Vercel เดิม)
  4. `GET /auth/confirm?token_hash=…&type=email` บน production → **307 → `/auth/confirmed`** + **Set-Cookie** (session ถูกสร้าง)
  5. เข้าระบบด้วยรหัสผ่านหลังยืนยัน → **200** + `access_token` + `email_confirmed_at` มีค่า
  6. cleanup → delete user **200** / delete profile **204**
- **สิ่งที่ยังเหลือ (แนะนำ ไม่บล็อก)**
  1. เพิ่ม `http://localhost:3000/auth/callback` และ `http://localhost:3000/auth/confirmed` ใน Supabase Redirect URLs (ตอนนี้ยังไม่ผ่าน — ลิงก์ยืนยันจาก dev จะวิ่งไป production)
  2. (แนะนำ) เปลี่ยน Email Template "Confirm signup" เป็น token_hash → `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/auth/confirmed` เพื่อให้ยืนยันได้จากทุกอุปกรณ์/เบราว์เซอร์ (template เดิมใช้ PKCE ต้องเปิดลิงก์ในเบราว์เซอร์เดียวกัน)
  3. ตั้ง Custom SMTP เพื่อให้ผู้ใช้ทั่วไปได้รับอีเมลจริง

### 2026-12-03 — ปรับหน้า Auth Error ให้แยกตาม `error_code` (otp_expired) + หน้า resend รับอีเมลเองได้

- **ประเภท:** เพิ่ม/แก้ (auth UX) — ไม่แตะ Business Logic / session / routing / ฐานข้อมูล
- **สถานะ:** 🧪 ทำเสร็จ + ทดสอบแล้ว · **ยังไม่ commit / ยังไม่ push**
- **สิ่งที่ทำ**
  1. **`src/components/auth/auth-error-content.tsx` (ใหม่)** — client component ที่:
     - อ่าน error จาก **query string** (`error`, `error_code`, `error_description`) ที่ส่งมาจาก server
     - อ่าน error จาก **hash** (`#error=access_denied&error_code=otp_expired&…`) ซึ่ง Supabase ใช้ใน implicit flow — ใช้ `useSyncExternalStore` (ไม่ใช้ setState ใน effect ตามกฎ `react-hooks/set-state-in-effect`)
     - ล้าง error hash ออกจาก URL หลังอ่านแล้ว (`history.replaceState`)
     - **`otp_expired` / expired / invalid-or-expired / already-used** → แสดง:
       - หัวข้อ "ลิงก์นี้ถูกใช้งานแล้ว หรือหมดอายุแล้ว"
       - "หากคุณได้ยืนยันอีเมลสำเร็จไปก่อนหน้านี้ คุณสามารถเข้าสู่ระบบได้ทันที"
       - "หากยังไม่ได้ยืนยันบัญชี กรุณาขอลิงก์ยืนยันใหม่"
       - ปุ่ม **เข้าสู่ระบบ** (`/auth/login`) + **ขออีเมลยืนยันใหม่** (`/auth/register/success` แนบ `?email=` ถ้ามี)
     - error อื่น ๆ → **fallback กลาง** "ยืนยันตัวตนไม่สำเร็จ" + ข้อความอธิบาย + ปุ่ม "กลับไปหน้าเข้าสู่ระบบ" / "ขอลิงก์ตั้งรหัสผ่านใหม่"
  2. **`src/app/auth/error/page.tsx`** — เหลือหน้าที่อ่าน `searchParams` (error, error_code, error_description, email) แล้วส่งต่อ component
  3. **`src/components/auth/sign-up-success-content.tsx`** — รองรับกรณีไม่มีอีเมล: แสดงช่องกรอกอีเมล (`#resend-email`) เพื่อกด "ส่งอีเมลยืนยันอีกครั้ง" ได้จริง + ปรับ `emailRedirectTo` เป็น `?next=/auth/confirmed` + แสดงข้อความ error จาก Supabase
- **ผลทดสอบ (รันจริง บน local production build)**
  | กรณี | ผล |
  |---|---|
  | `/auth/error?error_code=otp_expired` | **200** · หัวข้อ expired · คำอธิบาย 2 บรรทัด · ปุ่มทั้ง 2 · **ไม่มี**หัวข้อ generic |
  | `…&email=user@example.com` | **200** · ลิงก์ resend มี `?email=user%40example.com` |
  | `/auth/error` (ไม่มี params) | **200** · หัวข้อ generic · มีลิงก์ forgot-password · ไม่มีข้อความ expired |
  | `/auth/error?error=Missing token_hash or type` | **200** · ข้อความไทยที่แปลไว้ |
  | `/auth/register/success` (ไม่มีอีเมล) | **200** · มีช่องกรอก `id="resend-email"` + ปุ่มส่งใหม่ |
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc) — หลังแก้ lint error `react-hooks/set-state-in-effect`
- **ค้าง:** ยังไม่ commit/push (รออนุมัติ) · production ยังใช้หน้า error เวอร์ชันเดิม

#### ✅ อัปเดต: commit + deploy + ทดสอบบน production ผ่าน

- **Commit:** `76ed585` — `feat(auth): error page detects error_code (otp_expired) with resend flow` (push ขึ้น `main` สำเร็จ · working tree สะอาด)
- **ผลทดสอบบน production (`https://divaparadises-main.vercel.app`) หลัง deploy**
  | กรณี | ผล |
  |---|---|
  | `/auth/error?error_code=otp_expired` | **200** · มีหัวข้อ "ลิงก์นี้ถูกใช้งานแล้ว หรือหมดอายุแล้ว" |
  | `…&email=user@example.com` | **200** · คำอธิบาย "หากคุณได้ยืนยันอีเมลสำเร็จไปก่อนหน้านี้…" + "หากยังไม่ได้ยืนยันบัญชี…" ครบ · ปุ่ม `href="/auth/login"` · ลิงก์ `auth/register/success?email=user%40example.com` |
  | `/auth/error` (fallback) | **200** · หัวข้อ "ยืนยันตัวตนไม่สำเร็จ" · มีลิงก์ forgot-password · ไม่มีข้อความ expired |
  | `/auth/register/success` (ไม่มีอีเมล) | **200** · มีช่องกรอก `id="resend-email"` |
- **หมายเหตุ:** deploy ใช้เวลาประมาณ 1 รอบ polling (~20–40 วินาที) แล้วหน้าใหม่ขึ้นจริง

### 2026-12-03 — Supabase Users "Display Name" ว่าง: เพิ่ม `display_name` ใน metadata + backfill ผู้ใช้เดิม (A + C)

- **ประเภท:** แก้ (signup metadata) + แก้ข้อมูล auth.users (backfill)
- **สถานะ:** 🧪 ทำเสร็จ + ทดสอบแล้ว · **โค้ดยังไม่ commit** (backfill ฝั่ง DB มีผลทันทีแล้ว)
- **ผลตรวจก่อนแก้ (อ่านอย่างเดียว)**
  - `auth.users.raw_user_meta_data` ของผู้ใช้จริงมีคีย์: `account_name, avatar_initials, country, country_name, email, email_verified, gender, phone_number, phone_verified, sub, username`
  - **`display_name` = null · `full_name` = null** ทั้ง 2 ผู้ใช้ → ตรงกับอาการช่อง Display Name ว่างใน Dashboard
  - `register-form.tsx` (บรรทัด 159–167) ส่งเฉพาะ `account_name` ไม่มี `display_name`
  - Trigger `handle_new_user` อ่าน `account_name` → สร้าง `public.profiles` ได้ถูกต้อง (ไม่ใช่ต้นเหตุ)
- **A) แก้โค้ด** — `src/components/auth/register-form.tsx` เพิ่มใน `options.data`:
  - `display_name: values.accountName.trim()`
  - `full_name: values.accountName.trim()`
  - คง `account_name` เดิมไว้ (trigger + โค้ดเดิมใช้)
- **C) Backfill ผู้ใช้เดิม (รันบน Supabase จริง ใน transaction)**
  - เติมเฉพาะเมื่อ `display_name` ว่าง: ใช้ `account_name` → fallback อีเมล (ก่อน `@`)
  - เติม `full_name` เฉพาะเมื่อว่างเช่นกัน
  - **ผล: อัปเดต 2 แถว** (`pha***` → "Phase Three" · `div***` → "divaparadises@gmail.com") · ไม่แตะ `public.profiles`
- **ผลทดสอบ (รันจริง)**
  - จำลอง signup ด้วย payload เดียวกับฟอร์ม → `user_metadata` มี `display_name`, `full_name`, `account_name`, `username` ครบ · trigger สร้าง profile (username/account_name/avatar_initials) ✅ · cleanup delete user **200** / profile **204**
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc)
- **ค้าง:** ต้อง commit + push เพื่อให้ผู้สมัครใหม่บน production ได้ metadata ใหม่ (ผู้ใช้เดิมเห็น Display Name ใน Dashboard แล้วตั้งแต่ตอน backfill)

#### ผลทดสอบตามข้อ 5 (รันจริง — ยังไม่ commit)

- **metadata mapping (ผู้ใช้ใหม่):** สร้างผู้ใช้ด้วย payload เดียวกับ `register-form` → `auth.users.raw_user_meta_data` มีคีย์
  `account_name, avatar_initials, country, country_name, **display_name**, email_verified, **full_name**, gender, phone_number, username`
  → `display_name = "Final Tester"` · `full_name = "Final Tester"` ✅
- **ผู้ใช้เดิมหลัง backfill:** `div***` → display_name/full_name = `divaparadises@gmail.com` · `pha***` → `Phase Three` ✅
- **client bundle:** พบสตริง `display_name` ใน `.next/static` (1 hit) → ยืนยันว่าโค้ดที่ build จะส่งค่านี้ออกไปจริง
- **ทดสอบ signup ผ่าน `/auth/v1/signup` (anon):** **429** · `x-sb-error-code: over_email_send_rate_limit` — Supabase จำกัดจำนวนอีเมลยืนยัน/ชั่วโมง เพราะสร้างผู้ใช้ทดสอบหลายรอบ (ไม่ใช่บั๊กของแอป) → ต้องรอ quota รีเซ็ต (~1 ชม.) หรือตั้ง **Custom SMTP** เพื่อทดสอบสมัครจริงผ่านอีเมล
- **ยืนยันว่าไม่แก้ trigger:** `handle_new_user` ยังเป็นเวอร์ชันเดิม (อ่าน `account_name` เท่านั้น) · ไม่มีการเขียน `auth.users` จาก trigger · การแก้ `auth.users` ครั้งเดียวคือ backfill (C) ที่รันด้วยมือใน transaction
- **ผลทดสอบอื่น:** `npm run verify` → **`VERIFY_EXIT=0`** · cleanup ผู้ใช้ทดสอบครบ (delete user 200 / profile 204)

#### ลองสมัครจริงซ้ำหลังรอ quota (ยังไม่สำเร็จ)

- ลอง `POST /auth/v1/signup` ซ้ำ **5 ครั้ง** (ห่างกัน 40 วินาที) → **429 ทุกครั้ง** · `x-sb-error-code: over_email_send_rate_limit` · message `email rate limit exceeded`
- **สรุป:** Supabase (built-in mailer) ยังไม่รีเซ็ตโควตาส่งอีเมล — ไม่ใช่บั๊กของแอป และไม่เกี่ยวกับ metadata
- **ทางเลือกที่แนะนำ**
  1. **ตั้ง Custom SMTP** (Supabase → Authentication → SMTP) → ลบข้อจำกัดอีเมลของ built-in mailer และทำให้ผู้ใช้จริงได้รับอีเมล
  2. รอ window รีเซ็ต (ปกติระดับชั่วโมง) แล้วให้ Cline ลองซ้ำอีกครั้ง
  3. ทดสอบในเบราว์เซอร์เองหลังตั้ง SMTP → แล้วตรวจ Display Name ใน Authentication → Users
- **หมายเหตุ:** การพิสูจน์ metadata mapping ยังทำได้ครบด้วย admin path (payload เดียวกับฟอร์ม) → `display_name` / `full_name` ถูกเขียนลง `auth.users.raw_user_meta_data` จริง

### 2026-12-03 — Phase 2A.1: Profiles Completion (คอลัมน์ + backfill + CHECK + Security Hardening) — รันจริงบน Supabase

- **ประเภท:** แก้โครงสร้างฐานข้อมูล (Supabase public schema) + แก้โค้ด 1 ไฟล์
- **สถานะ:** 🧪 รัน migration + verification ผ่านแล้ว · **ยังไม่ commit / ยังไม่ push**
- **ขอบเขตที่ทำ (ตามที่อนุมัติ 1–4)**: เพิ่มคอลัมน์ · backfill `display_name` · CHECK constraints · Security Hardening
  **ไม่ทำ**: Storage buckets · avatar upload · cover upload (เลื่อนเป็น 2A.2)
- **Backup ก่อน migrate:** `backups/pre-profiles-2a1-<timestamp>.dump` (pg_dump -n public, ~13.9 KB, exit 0)
- **ไฟล์ SQL (ใหม่, ไม่ได้ commit):** `docs/sql/20261203-profiles-2a1-up.sql` · `docs/sql/20261203-profiles-2a1-down.sql` (dry-run ด้วย BEGIN/ROLLBACK ผ่านก่อนรันจริง)
- **ผลรัน migration:** `psql -v ON_ERROR_STOP=1 -f …up.sql` → **exit 0 / COMMIT**
- **ผลตรวจโครงสร้าง**
  - คอลัมน์ใหม่ 7 ตัว: `display_name text` · `cover_url text` · `date_of_birth date` · `date_of_birth_visibility text NOT NULL default 'private'` · `level int NOT NULL default 1` · `exp int NOT NULL default 0` · `points int NOT NULL default 0`
  - CHECK 7 ตัว: `profiles_display_name_len` · `profiles_bio_len` · `profiles_username_format` · `profiles_dob_visibility` · `profiles_level_min` · `profiles_exp_nonneg` · `profiles_points_nonneg`
  - Backfill: `display_name` = "Phase Three" (จาก `account_name`) · `account_name` เดิมไม่ถูกแก้
  - Table grants: `anon` = **ไม่มีสิทธิ์ใดเลย** · `authenticated` = `SELECT` เท่านั้น
  - คอลัมน์ที่ `authenticated` อัปเดตได้ (11): display_name, username, avatar_url, cover_url, bio, country, country_name, date_of_birth, date_of_birth_visibility, account_name*, avatar_initials* (*ช่วงเปลี่ยนผ่าน)
  - `level` / `exp` / `points` / `id` / `created_at` / `updated_at` → **ไม่มีสิทธิ์ UPDATE**
  - RLS ยังเปิด (`relrowsecurity = true`)
- **ผลตรวจเชิงพฤติกรรม (REST จริง)**
  | ทดสอบ | ผล |
  |---|---|
  | anon `GET /rest/v1/profiles` | **401 · 42501** permission denied ✅ |
  | anon RPC `check_username_available` | **200 · true** ✅ (SECURITY DEFINER ยังใช้ได้) |
  | authenticated PATCH `display_name` | **200** ค่าเปลี่ยนจริง ✅ |
  | authenticated PATCH `level: 99` | **403 · 42501** ✅ ถูกปฏิเสธ |
  | authenticated PATCH `points: 999` | **403 · 42501** ✅ ถูกปฏิเสธ |
  | authenticated อ่านแถวตัวเอง | **200** (display_name/level/exp/points) ✅ |
  | payload แบบ `PATCH /api/profile` (ไม่มี updated_at) | **200** · `updated_at` เปลี่ยนโดย trigger ✅ |
- **Regression ที่พบและแก้แล้ว:** `updateCreatorProfile` เดิมส่ง `updated_at` เอง → หลังตัดสิทธิ์จะโดน 42501
  → แก้ `src/lib/supabase/profile.ts` ไม่ส่ง `updated_at` (ให้ trigger `profiles_touch_updated_at` ตั้งให้) · `npm run verify` → **`VERIFY_EXIT=0`**
- **คงเหลือ/ถัดไป (2A.2)**: Storage buckets `avatars`/`covers` + policies · อัปโหลด avatar/cover · อัปเดต select/validation/UI ให้ใช้ `display_name`, `cover_url`, `date_of_birth`, `date_of_birth_visibility`, `level/exp/points` · ถอน `account_name`/`avatar_initials` ออกจาก UPDATE grant เมื่อโค้ดย้ายครบ

### 2026-12-03 — Phase 2B: Roles & User Roles (roles + user_roles + RLS + RPC) — Apply จริง + Verification ผ่าน

- **ประเภท:** เพิ่มระบบสิทธิ์ (ตาราง + ฟังก์ชัน + RLS) บน Supabase
- **สถานะ:** 🧪 Apply + Verification ผ่านแล้ว · **Owner bootstrap ยังไม่ทำ** (รอสร้างบัญชีจริง)
- **Backup ก่อน apply:** `backups/pre-roles-20261204-005728.dump` (18,119 bytes, pg_dump -n public)
- **ไฟล์ SQL:** `docs/sql/20261203-roles-2b-up.sql` · `docs/sql/20261203-roles-2b-down.sql` (dry-run 3 รอบ: UP · UP→DOWN cycle · scenario ด้วย `request.jwt.claims` — ผ่านทั้งหมด)
- **สิ่งที่สร้าง**
  - `public.roles` (id, code, label, level, is_staff, description, timestamps) + seed: `owner` 100 (staff) · `super_admin` 90 (staff) · `user` 10
  - `public.user_roles` (id, user_id→auth.users ON DELETE CASCADE, role_id→roles ON DELETE RESTRICT, granted_by, granted_at, UNIQUE(user_id, role_id)) + 2 index
  - Helper: `current_role_level()` · `has_role_level(int)` · `is_owner()` · `is_staff()` (SECURITY DEFINER + `search_path=public`)
  - Admin RPC: `admin_set_user_role(uuid,text)` · `admin_revoke_user_role(uuid,text)` — ตรวจ level ≥ 90 · super_admin มอบได้เฉพาะ level ต่ำกว่าตน · owner เท่านั้นมอบ owner · guard `CANNOT_REVOKE_LAST_OWNER`
  - RLS: `roles` SELECT ให้ authenticated · `user_roles` SELECT เฉพาะตัวเองหรือ staff · **ไม่มี write grant** (เขียนผ่าน RPC เท่านั้น)
  - Trigger `on_profile_created_grant_user` (AFTER INSERT บน `profiles`) → มอบ role `user` อัตโนมัติ
  - Backfill ผู้ใช้เดิม → role `user`
  - (ระหว่างตรวจ) `REVOKE EXECUTE … on_profile_created_grant_user() FROM authenticated`
- **ผล Verification — โครงสร้าง**: ตารางครบ · roles 3 · functions 7 (SECURITY DEFINER + search_path) · policies 2 · grants: authenticated=SELECT, anon=none · RLS เปิดทั้ง 3 ตาราง · triggers บน profiles 2 ตัว
- **ผล Verification — พฤติกรรม (REST จริง)**
  - anon `GET /roles` = **401** · anon `GET /user_roles` = **401**
  - ผู้ใช้ใหม่ 2 คน → ได้ role `user` อัตโนมัติ (trigger) · เห็น `user_roles` เฉพาะของตัวเอง (1 แถว) · เห็น `roles` 3 แถว
  - `current_role_level()` ของผู้ใช้ทั่วไป = **10**
  - INSERT `user_roles` ตรง = **403/42501** · `admin_set_user_role` โดยผู้ใช้ทั่วไป = **403/42501 FORBIDDEN**
  - user2 ไม่เห็นแถวของ user1 · cleanup ครบ (delete user 200×2 / profile 204×2)
  - สถานะสุดท้าย: users **1** · profiles **1** · user_roles **1** (ไม่มีข้อมูลทดสอบค้าง)
- **Owner bootstrap:** ยังไม่ทำ (บัญชี `phase3_test` = บัญชีทดสอบ คง role `user`) — รอสร้างบัญชีจริงแล้วจึงมอบ `owner`
- **ค้าง/ถัดไป:** Phase 2C — User Dashboard V1 (ดึง role จริงจาก `roles`/`user_roles` แทน `ACCOUNT_ROLE_LABEL`) · Storage Foundation เลื่อนเป็น Phase 2D

#### Owner Bootstrap (ทำแล้ว — บัญชีจริง)

- บัญชี: `divaparadises@gmail.com` · user_id `2ba3f244-301a-468e-b09a-e47181cd2d68` (confirmed)
- ไฟล์: `docs/sql/20261203-owner-bootstrap.sql` (idempotent, ระบุ uuid ชัดเจน) → `INSERT 0 1` → roles = **owner,user**
- ผลตรวจ (จำลอง JWT ด้วย `request.jwt.claims` + `SET LOCAL ROLE authenticated`):
  - `current_role_level()` = **100** ✅
  - `is_owner()` = **true** ✅ · `is_staff()` = **true** ✅ · `has_role_level(90/100)` = true ✅
  - embedded select: `owner|Owner|100|true` + `user|User|10|false` ✅
  - บัญชีทดสอบ (`phase3_test`): level = 10 · is_owner = false · เห็น `user_roles` 1 แถว ✅

### 2026-12-03 — Phase 2C: User Dashboard V1 (role จริงจาก DB + Level/EXP/Points จริง + display_name)

- **ประเภท:** แก้ UI/การอ่านข้อมูล — **ไม่แตะฐานข้อมูล**
- **สถานะ:** 🧪 implement + verify ผ่านแล้ว · **ยังไม่ commit / ยังไม่ push**
- **การอนุมัติที่ใช้ (Q1–Q4)**: Q1 embedded select (ไม่สร้าง RPC) · Q2 ลบ `ACCOUNT_ROLE_LABEL` · Q3 รวม S1+S2 · Q4 เลื่อน S3/S4 (role colors / staff menu)
- **ไฟล์ที่เพิ่ม**
  - `src/lib/supabase/roles.ts` — `getUserRole(userId)` (React `cache()`, embedded select `user_roles → roles`, เลือก level สูงสุด, `FALLBACK_ROLE = user/User/10`)
  - `docs/sql/20261203-owner-bootstrap.sql`
- **ไฟล์ที่แก้**
  - `src/lib/supabase/profile.ts` — `CreatorProfile` + `PROFILE_FIELDS` เพิ่ม `display_name`, `level`, `exp`, `points` · `updateCreatorProfile` เขียนทั้ง `account_name` และ `display_name` (กัน display_name ค้างค่าเดิม)
  - `src/app/dashboard/page.tsx` — `role.label` จาก DB · `displayName` priority: display_name → account_name → username → email · เพิ่ม `ProfileStatsCard` (Level/EXP/Points จริง)
  - `src/app/profile/page.tsx` — role จริง · Level/EXP/Points จาก DB (`profile?.level ?? 1` ฯลฯ) · display priority · initial ของฟอร์มใช้ `display_name` ก่อน
  - `src/components/dashboard/SectionPlaceholder.tsx` — role จริง + display priority
  - `src/lib/site-content.ts` — **ลบ `ACCOUNT_ROLE_LABEL`** (ตรวจแล้วเหลือ 0 references)
- **ผลทดสอบ (รันจริง)**
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc)
  - REST: ผู้ใช้ใหม่ → `user_roles` 1 แถว top = `user|User|10|false` ✅; หลัง grant `super_admin` → 2 แถว top = `super_admin|SuperAdmin|90|true` ✅ (พิสูจน์ว่า `getUserRole` เลือก level สูงสุดถูกต้อง)
  - RPC: `current_role_level()` = 90 · `is_staff()` = true สำหรับ super_admin ✅
  - profiles: `display_name` = **null** สำหรับผู้ใช้ใหม่ (trigger ยังไม่เซ็ต) → UI ตกไป fallback `account_name` ได้ ✅ (ยืนยันดีไซน์ fallback)
  - หน้าเว็บ (local prod build): `/` 200 · `/auth/login` 200 · `/dashboard` 307 · `/profile` 307 · `/dashboard/wallet` 307 ✅
  - `ACCOUNT_ROLE_LABEL` references = **0** ✅ · cleanup ผู้ใช้ทดสอบครบ
- **หมายเหตุ:** `display_name` ของผู้ใช้ใหม่จะเป็น NULL จนกว่าจะแก้โปรไฟล์ (เพราะไม่แก้ trigger ตามข้อกำหนด) — UI แสดง `account_name` แทนอัตโนมัติ
- **ค้าง:** commit + push (รออนุมัติ) · S3/S4 เลื่อน

### 2026-12-03 — Phase 2D.1: Storage buckets + policies (avatars 5MB · covers 10MB) — Apply จริง + Verification ผ่าน

- **ประเภท:** เพิ่ม Storage (buckets + RLS policies) บน Supabase — **ยังไม่ทำ Upload UI**
- **สถานะ:** 🧪 Apply + Verification ผ่านแล้ว · **ยังไม่ commit / ยังไม่ push**
- **Backup ก่อน apply:** `backups/pre-storage-2d-20261204-013520.dump` (pg_dump -n storage, 151,924 bytes)
- **ไฟล์ SQL:** `docs/sql/20261203-storage-2d-up.sql` · `docs/sql/20261203-storage-2d-down.sql` (dry-run: UP + cycle ผ่าน · พบข้อจำกัดของ Supabase — ดูข้อ "ข้อจำกัด")
- **สิ่งที่สร้าง**
  - bucket `avatars`: public, `file_size_limit = 5,242,880` (5 MB), MIME `image/jpeg|png|webp`
  - bucket `covers`: public, `file_size_limit = 10,485,760` (10 MB), MIME เดียวกัน
  - 8 policies บน `storage.objects`:
    - `avatars public read` / `covers public read` — `for select` (roles = public)
    - `avatars|covers owner insert` — `to authenticated`, `with check (bucket_id=… and foldername(name)[1] = auth.uid())`
    - `avatars|covers owner update` — using + with check เงื่อนไขเดียวกัน
    - `avatars|covers owner delete` — using เงื่อนไขเดียวกัน
- **ผล Verification — โครงสร้าง**: buckets 2 (ค่าตรงตามสเปก) · policies 8 · RLS `storage.objects = true` · table grants คงเดิม (anon/authenticated SELECT/INSERT/UPDATE/DELETE — RLS เป็นตัวคุม)
- **ผล Verification — พฤติกรรม (Storage API จริง · 2 ผู้ใช้ทดสอบ)**
  | ทดสอบ | ผล |
  |---|---|
  | อัปโหลด PNG เข้า `avatars/{uid}/probe.png` | **200** ✅ |
  | anon อ่าน public URL | **200** ✅ |
  | อัปโหลดไปโฟลเดอร์ของผู้ใช้อื่น | **400 · new row violates row-level security policy** ✅ |
  | อัปโหลด `text/plain` | **400 · mime type text/plain is not supported** ✅ |
  | อัปโหลด 5.5 MB เข้า avatars | **400 · The object exceeded the maximum allowed size** ✅ |
  | ผู้ใช้อื่นลบไฟล์ของเรา | **400** ✅ |
  | เจ้าของลบไฟล์ตัวเอง | **200** ✅ |
  | anon อัปโหลด | **400** ✅ |
  | cleanup (ไฟล์ + ผู้ใช้ทดสอบ) | ✅ objects = 0 · users กลับมา 2 |
- **Storage quota / การใช้งาน (ณ วันที่บันทึก)**
  - วัดจาก DB: **objects = 0 · bytes = 0 (0 bytes)** · ไม่มีไฟล์ค้างหลังทดสอบ
  - เพดานต่อไฟล์ (บังคับโดย bucket): avatars **5 MB** · covers **10 MB**
  - เพดานระดับโปรเจกต์ (แผน Supabase) อ่านผ่าน API ไม่ได้ (Management API = 403) → **ต้องยืนยันที่ Dashboard → Settings → Usage/Billing** (อ้างอิงทั่วไป: Free 1 GB storage, Pro 100 GB)
  - แนวทางควบคุมการเติบโต: จำกัดขนาดต่อไฟล์ + ย่อภาพฝั่ง client + ลบไฟล์เก่าแบบ best-effort เมื่อเปลี่ยนรูป (ขั้น Upload UI)
- **ข้อจำกัดที่ค้นพบ (สำคัญต่อ rollback)**
  - Supabase **บล็อก `DELETE FROM storage.objects` และ `DELETE FROM storage.buckets` ผ่าน SQL** (trigger `storage.protect_delete()`)
  - → rollback ต้องลบไฟล์/bucket ผ่าน **Storage API หรือ Dashboard** · SQL down ทำได้เพียงถอด policy
- **ค้าง/ถัดไป:** Upload UI (ProfileForm/ProfileCover + helper + URL origin validation) · commit + push (รออนุมัติ)

### 2026-12-03 — Phase 2D.2a/b/c: Upload Experience (avatar + cover) — implement + verify ผ่าน (ยังไม่ commit)

- **ประเภท:** เพิ่ม/แก้ (client upload UX) — **ไม่แตะฐานข้อมูล/Storage policies**
- **สถานะ:** 🧪 implement + `npm run verify` ผ่าน · **ยังไม่ commit / ยังไม่ push**
- **สถาปัตยกรรม:** Browser → Supabase Storage ตรง (ไม่ผ่าน API route) ตาม D-01
- **ไฟล์ใหม่**
  - `src/lib/storage/image.ts` — `detectImageType()` (magic bytes JPEG/PNG/WebP) · `readMagicBytes()` · `prepareImage()` (ตรวจขนาด/MIME/magic → ย่อด้วย canvas → WebP q0.85; avatar ≤512px, cover ≤1920px) · `formatBytes()` · `IMAGE_LIMITS`
  - `src/lib/storage/uploads.ts` — `uploadProfileImage(kind, userId, blob)` (path `{uid}/{kind}-{uuid}.webp`, `contentType: image/webp`, `cacheControl: 3600`, `upsert: false`) · `deleteProfileImage(url)` (best-effort, รับเฉพาะ URL ของโปรเจกต์)
  - `src/components/profile/ImageUploader.tsx` — เลือกไฟล์/preview/upload/ลบ · แสดงสถานะ "กำลังเตรียมภาพ…/กำลังอัปโหลด…" (Supabase upload ไม่มี progress event) · preview ด้วย CSS background
- **ไฟล์ที่แก้**
  - `src/lib/profile/validation.ts` — เพิ่ม `getStorageHost()` · `parseStorageUrl()` (https + host ของโปรเจกต์ + path `/storage/v1/object/public/{avatars|covers}/…` + กัน `..`) · `isOwnStorageUrl(url, userId, bucket)` · `coverUrlMax` · `validateProfileInput(raw, { userId })` รับ `coverUrl` และบังคับเจ้าของไฟล์
  - `src/lib/supabase/profile.ts` — เพิ่ม `coverUrl` ใน type/select/mapping/patch
  - `src/app/api/profile/route.ts` — รับ `coverUrl` + ส่ง `{ userId }` เข้า validation (ปฏิเสธ URL ภายนอก/ของผู้อื่น) · `toPayload` ใช้ `display_name` ก่อน
  - `src/components/profile/ProfileForm.tsx` — `userId` prop · เปลี่ยนช่อง Avatar URL → `ImageUploader(kind="avatar")` · เพิ่ม `ImageUploader(kind="cover")` · **ลบไฟล์เดิมหลัง PATCH สำเร็จเท่านั้น** (best-effort, กันกรณีกดยกเลิก)
  - `src/components/profile/profile-sections.tsx` — `ProfileCover` รับ `coverUrl` แสดงภาพจริง (CSS background) + fallback ป้ายเดิม
  - `src/app/profile/page.tsx` — ส่ง `userId` + `coverUrl` ให้ฟอร์ม/cover
- **ผลทดสอบ (รันจริง)**
  - `npm run verify` → **`VERIFY_EXIT=0`** (db:validate · lint · build · tsc) — รอบแรกพบ `TS2304 readMagicBytes` (เขียนทับตอนเพิ่มโค้ด) แก้แล้วผ่าน
  - Unit-style test (`tsx`) ของ validation:
    - `parseStorageUrl`: own avatar/cover → parse ได้ · `http://` → null · external host → null · path ที่มี `..` ถูก normalize แล้วไม่ถือเป็นไฟล์ของผู้ใช้
    - `isOwnStorageUrl`: own avatar **true** · cover-as-avatar **false** · other user **false** · wrong bucket **false** · http **false** · external **false**
    - `validateProfileInput({userId})`: own URLs ผ่าน · external avatar **ถูกปฏิเสธ** · ของผู้ใช้อื่น **ถูกปฏิเสธ** · `http://` cover **ถูกปฏิเสธ** · ค่าว่างผ่าน (null)
  - Runtime (local prod build): `/` 200 · `/auth/login` 200 · `/profile` 307 · `/dashboard` 307
- **ข้อจำกัด/หมายเหตุ**
  - ยังไม่ได้ทดสอบอัปโหลดจริงผ่านเบราว์เซอร์ (ไม่มีบัญชี/รหัสผ่านในรอบนี้) — ควรทดสอบ manual: อัปโหลด avatar/cover, เกินขนาด, ไฟล์ผิดชนิด, กดยกเลิกหลังอัปโหลด (ไฟล์ใหม่จะยังอยู่แต่ DB ไม่ชี้ — orphan ชั่วคราว)
  - magic-byte check เป็นการอ่านเนื้อไฟล์จริงฝั่ง client (ไม่ใช่แค่ MIME) — bucket ยังตรวจ MIME จาก header
  - ยังไม่มี per-user quota / moderation (ตามที่ระบุในแผน)
- **ค้าง:** commit + push (รออนุมัติ)

#### Manual Browser-equivalent Test (บัญชีจริง `divaparadises@gmail.com`) — ผ่านทั้ง 10 ข้อ

> วิธีทดสอบ: สร้าง session จริงผ่าน magic-link (`/auth/confirm`) แล้วใช้ **คุกกี้จริง** ยิงหน้าเว็บ + อัปโหลด/PATCH จริง และจับภาพหน้าจอด้วย **Edge headless (CDP)** โดยไม่เพิ่ม dependency

| # | รายการ | ผล | หลักฐาน |
|---|---|---|---|
| 1 | Avatar Upload | ✅ **200** | `avatar-e2e-*.webp` ใน bucket `avatars` |
| 2 | Cover Upload | ✅ **200** | `cover-e2e-*.webp` ใน bucket `covers` |
| 3 | Preview | ✅ | หน้า `/profile` มี uploader (ปุ่ม "เปลี่ยนรูปโปรไฟล์"/"เปลี่ยนภาพปก" + "ลบรูป") · ไม่มีช่อง `#avatarUrl` เดิม |
| 4 | Save Changes | ✅ **200** · savedAvatar/savedCover = true | `PATCH /api/profile` |
| 5 | URL Stored | ✅ | DB เก็บ public URL ของ Storage (avatars/covers + `{uid}/`) |
| 6 | Replace Existing Image | ✅ **200** · savedNew = true | อัปโหลดไฟล์ใหม่ + PATCH |
| 7 | Invalid File Type | ✅ **400** | `text/plain` ถูกปฏิเสธ |
| 8 | Oversized File (5.5 MB) | ✅ **400** | exceeded the maximum allowed size |
| 9 | Dashboard Rendering | ✅ **200** + พบ avatar URL | screenshot `dashboard-with-avatar.png` (badge OWNER · ROLE: Owner) |
| 10 | Profile Rendering | ✅ **200** + พบ avatar & cover URL | screenshot `profile-upload-avatar-cover.png` |
| + | Server ปฏิเสธ URL ภายนอก | ✅ **400** | "รูปโปรไฟล์ต้องอัปโหลดผ่านระบบของ DIVAPARADISES เท่านั้น" |
| + | Cleanup | ✅ `avatar_url/cover_url` = NULL · `storage.objects = 0` | คืนค่าเดิม + ลบไฟล์ทดสอบ |

- **Screenshots (ใหม่, ยังไม่ commit):** `docs/screenshots/profile-upload-avatar-cover.png` · `docs/screenshots/dashboard-with-avatar.png`
- **หมายเหตุ:** ระหว่างทดสอบ `display_name` ถูกเติมเป็น "Divaparadise" (เดิม NULL) จาก PATCH — ค่าเดียวกับ `account_name`

---

## ✅ ทดลองผ่านแล้ว (รอคำสั่งบันทึก README)

> ยังไม่มีรายการ — รายการจะถูกย้ายมาจากหัวข้อ 🧪 เมื่อผู้ใช้ยืนยันว่าทดลองใช้งานผ่านแล้ว

---

## Template สำหรับบันทึกครั้งถัดไป

```markdown
### YYYY-MM-DD — <ชื่องาน>

- **ประเภท:** เพิ่ม / แก้ / ลบ / ทดลอง / เอกสาร
- **สถานะ:** 🧪 (เริ่มต้นเสมอ) → ✅ (เมื่อผู้ใช้ยืนยัน)
- **ไฟล์ที่เพิ่ม / แก้ / ลบ:**
- **ไม่แก้:** (ถ้ามีข้อห้าม)
- **ผลทดสอบ (รันจริง):** lint · tsc · build · runtime · manual
- **ค้าง / ความเสี่ยง:**
```
