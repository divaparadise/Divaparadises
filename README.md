# Divaparadises.com — Project Root

โครงสร้างแบบ monorepo (Turborepo + npm workspaces) สำหรับ Divaparadises.com
**สถานะ: production — Supabase เป็นฐานข้อมูล/auth หลัก · deploy บน Vercel (`divaparadises-main`) · PostgreSQL local + Prisma ใช้เป็นเครื่องมือ dev**

---

## 0) สัญลักษณ์สถานะ & กติกาการบันทึก

เอกสารนี้ติดป้ายสถานะกำกับทุกส่วนของระบบ เพื่อแยกของที่ **ใช้งานจริง** ออกจากของที่ **วางแผนไว้ล่วงหน้าแต่ยังไม่ถึงคิว**
**ของเก่าไม่ถูกลบ** — ประวัติการทดลองและสิ่งที่พักไว้จะถูกเก็บพร้อมเหตุผลและเงื่อนไขที่จะกลับมาใช้

| ป้าย | ความหมาย | เงื่อนไขการเปลี่ยนป้าย |
|---|---|---|
| ✅ **ใช้งานแล้ว** | ต่อเข้าระบบจริง มีโค้ดเรียกใช้ และผ่านการทดสอบบน runtime | ใช้จริงในหน้า/ฟีเจอร์ที่ deploy ได้ |
| 🧪 **กำลังทดลอง** | เขียน/ติดตั้งแล้ว อยู่ระหว่างทดสอบ ยังไม่เปิดให้ผู้ใช้จริง | ผ่าน lint + tsc + build + ทดสอบ manual → เลื่อนเป็น ✅ |
| ⏳ **ยังไม่ได้ใช้งาน** | วางแผนไว้ / เตรียมโครงไว้ / เคยทดลองแล้วพักไว้ — รอการรองรับของระบบในอนาคต | เริ่มพัฒนาจริง → 🧪 |
| 🔒 **ความลับ** | ไฟล์/ค่าที่ห้าม commit (อยู่ใน `.gitignore`) | — |

### กติกาการบันทึก (ทุกครั้งที่พัฒนา/แก้ไข)

1. ทุกการเปลี่ยนแปลง **ต้องมีบันทึกในหัวข้อ 9) Version history (Changelog)** ทันทีหลังทดสอบผ่าน
2. รูปแบบบันทึก: `วันที่ — หัวข้อ · ป้ายสถานะ` → ประเภท (เพิ่ม/แก้/ลบ/ทดลอง) → ไฟล์ที่กระทบ → ผลทดสอบจริง → สิ่งที่ยังค้าง
3. ของที่เลิกใช้/พักไว้ **ห้ามลบประวัติ** ให้เปลี่ยนป้ายเป็น ⏳ พร้อมเหตุผลและเงื่อนไขที่จะกลับมาใช้
4. ตัวเลข/คำสั่งในบันทึกต้องมาจากการรันจริง (lint · tsc · build · runtime) ไม่ใช่การคาดเดา
5. ภาพรวมการเติบโต (เริ่มทดลอง → ผ่านทดสอบ → ใช้งานจริง) สรุปไว้ที่หัวข้อ **10) บันทึกการเติบโตของระบบ (Growth Log)**

---

## 1) Folder structure

```text
E:\Divaparadises\
├── apps\
│   └── divaparadises-web\              # ✅ Next.js app (App Router + TypeScript + Tailwind)
│       ├── src\
│       │   ├── app\                    # ✅ routes / layouts (App Router)
│       │   │   ├── layout.tsx          # ✅ root layout + <PlatformFooter /> (footer ระดับแพลตฟอร์ม)
│       │   │   ├── page.tsx            # ✅ หน้าแรก (Home)
│       │   │   ├── auth\               # ✅ login · register(+success) · forgot/update-password · error · callback · confirm
│       │   │   ├── dashboard\          # ✅ overview · wallet/novels/music/settings (⏳ placeholder)
│       │   │   ├── profile\            # ✅ จัดการโปรไฟล์สมาชิก
│       │   │   ├── notes\              # ✅ ตัวอย่างอ่านตาราง notes จาก Supabase
│       │   │   ├── terms / privacy / support   # ✅ หน้า legal + help
│       │   │   ├── protected\          # 🧪 หน้าทดสอบ session (เหลือจาก template Supabase)
│       │   │   └── api\profile\        # ✅ GET / PATCH โปรไฟล์
│       │   ├── components\             # ✅ UI components ที่ใช้ร่วมกัน
│       │   │   ├── layout\             # ✅ navbar · footer (แม่แบบ) · platform-footer · legal-page
│       │   │   ├── sections\           # ✅ hero · novel-shelf · featured-* · gift-showcase · statistics
│       │   │   ├── auth\ dashboard\ profile\ motion\ three\ ui\   # ✅ ตามชื่อโฟลเดอร์
│       │   ├── features\               # ⏳ ว่าง (.gitkeep) — รอโมดูล novel / reader / studio
│       │   ├── lib\                    # ✅ helpers / config / site-content
│       │   │   └── supabase\           # ✅ client · server · session · profile · redirect
│       │   ├── services\               # ⏳ ว่าง (.gitkeep) — รอ data-access layer
│       │   ├── types\                  # ✅ shared TypeScript types (site.ts)
│       │   ├── hooks\                  # ✅ useUsernameCheck (ใช้จริงใน register-form)
│       │   └── generated\prisma\       # ⏳ Prisma Client ที่ generate (gitignored — ห้ามแก้มือ)
│       ├── prisma\                     # ⏳ schema + 9 migrations + seed (เครื่องมือ dev/CLI)
│       ├── scripts\                    # ✅ check-supabase.ts
│       ├── public\                     # ✅ fonts · gifts · images · models · novel-covers · video
│       ├── eslint.config.mjs
│       ├── next.config.ts
│       ├── package.json
│       ├── prisma7.config.ts           # ✅ config Prisma 7 (โหลด .env เอง)
│       ├── tailwind.config.mts         # ✅ JS config เสริม (theme.extend/plugins) โหลดผ่าน @config
│       ├── tsconfig.json
│       ├── vercel.json                 # ✅ install/build command สำหรับ Vercel
│       └── AGENTS.md
├── database\                           # ✅ PostgreSQL 18.4 (portable) + data + logs + 🔒 credentials
├── backups\                            # ✅ ไฟล์สำรอง (snapshot shadcn, log) — gitignored
├── docs\                               # ✅ เอกสารโปรเจกต์ + archive\ + screenshots\
├── .github\workflows\                  # ✅ ci.yml · deploy-after-ci.yml · vercel-deploy.yml
├── .vscode\mcp.json                    # ✅ Supabase MCP (workspace-level)
├── .agents\skills\                     # ✅ Agent skills (supabase ฯลฯ)
├── .env.local                          # 🔒 ความลับระดับ root (gitignored)
├── turbo.json · package.json           # ✅ Turborepo + npm workspaces
└── README.md · AI_AGENT_RULES.md · PROJECT_ENVIRONMENT_RULES.md
```

> - โฟลเดอร์ที่ยังไม่มีเนื้อหาจะเก็บไว้ด้วยไฟล์ `.gitkeep` และติดป้าย ⏳
> - `database\` และ `backups\` **ไม่ใช่โฟลเดอร์ว่าง** — มีข้อมูลจริงบนเครื่องนี้ แต่ถูก ignore ใน git (`database/*`, `backups/*`) จึงไม่ถูก commit
> - `database\` มี `postgres-credentials.txt` และ `supabase-credentials.txt` → 🔒 **ห้าม commit / ห้ามคัดลอกค่าลงเอกสาร**
> - `src/generated/prisma` เป็นโค้ดที่ generate ใหม่ทุกครั้งด้วย `npm run db:generate` — ห้ามแก้ด้วยมือ

## 2) Stack ที่ติดตั้ง

### 2.0) แพ็กเกจหลัก + สถานะการใช้งานจริง

| ส่วน | เวอร์ชัน | สถานะ | ใช้ที่ |
|---|---|---|---|
| Next.js | **16.4.6** (App Router, Turbopack, `cacheComponents`, `partialPrefetching`, `reactCompiler`, `proxy.ts` แทน middleware, `params` เป็น Promise/async) | ✅ | ทั้งแอป · `src/proxy.ts` กัน `/dashboard/*`, `/profile/*`, `/admin/*`, `/auth/*` · `next.config.ts` ตั้ง `images.qualities` + `remotePatterns` สำหรับปกนิยายจาก Supabase Storage |
| React | **19.3.0** | ✅ | ทั้งแอป · `useSyncExternalStore` ใช้แทน `setState` ใน effect เพื่อกัน hydration mismatch (ดู `components/ui/client-date.tsx`, `owner-novels/TtsPlayer.tsx`) |
| TypeScript | **6.0.3** (`strict`, pin exact — ต้อง `< 6.1` เพราะ `typescript-eslint` ยังไม่รองรับ TS 7) | ✅ | ทั้งแอป |
| Tailwind CSS | **4.3.5** (`@tailwindcss/turbopack` loader, ไม่ใช้ PostCSS) | ✅ | ทั้งแอป |
| ESLint | **^9** (`eslint-config-next` 16.4.6) | ✅ | `npm run lint` |
| Framer Motion | **14.14.0** | ✅ | `components/motion/*`, การ์ด/hero |
| GSAP | **3.15.1** + `@gsap/react` 2.1.2 | ✅ | `hero-banner` (timeline + ScrollTrigger) |
| Three.js / R3F / Drei | **0.187.0** / **9.8.2** / **10.7.9** | ✅ | `components/three/*` (lazy, `ssr: false`) |
| Supabase | `@supabase/ssr` **^0.12.7** + `@supabase/supabase-js` **^2.120.0** | ✅ | auth · `profiles` · `notes` · RPC `check_username_available` |
| shadcn stack | `shadcn` ^4.23.1 · `@base-ui/react` ^1.9.0 · `class-variance-authority` ^0.7.1 · `cn` ^0.5.2 · `lucide-react` ^1.85.0 · `tw-animate-css` ^1.4.0 | ✅ | `components/ui/*`, `tailwind.css` |
| country-flag-icons | **1.6.20** | ✅ | `auth/country-select.tsx` (ธง SVG) |
| babel-plugin-react-compiler | **1.0.0** | ✅ | `next.config.ts` → `reactCompiler: true` |
| Prisma | `prisma`/`@prisma/client`/`@prisma/adapter-pg` **7.10.1** + `pg` 8.23.1 + `dotenv` 18.0.10 | ⏳ | **ไม่มีโค้ด app เรียกใช้** — ใช้เป็นเครื่องมือ dev/CLI (`db:*`) เท่านั้น |
| zod | **^4.6.7** | ✅ | ใช้จริงใน Content Engine: `src/lib/content/validate/schema.ts` (`import { z } from "zod"`) ตรวจ Rich Text JSON · ทดสอบใน `src/lib/content/__tests__/*` |

> รายการ ⏳ ทั้งหมด **ไม่ถูกลบ** — เก็บไว้รอการพัฒนาถึงคิว (ดูหัวข้อ 6.1)

### 2.1) เครื่องมือ → ฟีเจอร์ Home Page

| ฟีเจอร์ (DIVAPARADISES) | เครื่องมือที่ใช้ |
|---|---|
| Cinematic Hero | Framer Motion (fade/stagger, `useScroll`) + GSAP timeline |
| Animated Cards | Framer Motion (`whileHover`, `layout`, `AnimatePresence`) |
| Parallax Effects | GSAP `ScrollTrigger` หรือ Framer `useScroll` + `useTransform` |
| 3D Cosmic Background | Three.js + React Three Fiber (`<Canvas>`) + Drei (`Stars`, `OrbitControls`, `Float`) |
| Premium Gaming Portal Style | Tailwind v4 `@theme` tokens + Framer Motion micro-interactions |

> สถานะ: **Animated Cards + Parallax ✅ · Cinematic Hero ระยะที่ 1 (timeline) ✅ · Cinematic Hero ระยะที่ 2 (ScrollTrigger scrub) ✅ · 3D Cosmic Background ✅** — ครบทั้ง 5 ฟีเจอร์ตาม brief

### 2.2) Assets ใน `public/` และการใช้งานจริง

| โฟลเดอร์ / ไฟล์ | จำนวน | สถานะ | ใช้ที่ |
|---|---|---|---|
| `novel-covers/*.jpg` | 12 ปก | ✅ 8 ใช้ / ⏳ 4 รอ | `NovelShelf` (8 ปก) + `FeaturedNovel` (`dragon-01.jpg`) — ที่ยังไม่ถูกเรียก: `cafe-01`, `ghost-01`, `naga-01`, `school-01` |
| `gifts/{crown,dragon,fairy,flower,heart,star}-3d.jpg` | 6 ไอคอน | ✅ | `GiftShowcase` (แถวของขวัญ) |
| `gifts/scene-01.jpg` (มังกร + กล่องของขวัญ) | 1 | ✅ | ภาพหลักของ `GiftShowcase` |
| `gifts/scene-02.jpg` (มังกรพ่นไฟ + เมืองวัด) | 1 | ✅ | พื้นหลัง `CinematicBanner` (มี parallax) |
| `gifts/scene-03.jpg` | 1 | ⏳ | สำรอง — ยังไม่มีโค้ดเรียกใช้ |
| `video/gif/Star.mp4` | 1 (3 MB) | ⏳ | ยังไม่มีโค้ดเรียกใช้ (เดิมตั้งใจใช้กับ hero ของ auth — ตอนนี้ `AuthShell` ไม่มีวิดีโอ) |
| `fonts/Kanit-SemiBold.ttf`, `Prompt-SemiBold.ttf` | 2 | ⏳ | ยังไม่ผูกกับ `next/font/local` |
| `fonts/helvetiker_{regular,bold}.typeface.json` | 2 | ⏳ | รอ three.js `Text3D` (ยังไม่มีโค้ด) |
| `images/gift/`, `models/` | — | ⏳ | โครงที่เตรียมไว้ ยังไม่มีโค้ดเรียกใช้ |

> หมายเหตุ: ไฟล์ทั้งหมดถูก**เปลี่ยนชื่อให้ URL สะอาด** (ตัด `.jpg.jpg` / `.png.jpg` และแทนชื่อยาว ๆ ด้วย `scene-0x.jpg`) — ดูรายละเอียดใน Changelog
> ไฟล์ ⏳ ทั้งหมด **ไม่ลบ** — เก็บไว้ใช้เมื่อฟีเจอร์ที่เกี่ยวข้องถูกพัฒนา (เช่น auth hero แบบวิดีโอ, 3D Text, ฟอนต์แบรนด์)

## 3) Installation commands (ที่ใช้สร้างโปรเจกต์นี้)

```powershell
# 1) สร้างโฟลเดอร์ราก
New-Item -ItemType Directory -Force -Path E:\Divaparadises,
  E:\Divaparadises\apps, E:\Divaparadises\database,
  E:\Divaparadises\backups, E:\Divaparadises\docs

# 2) สร้าง Next.js app (TypeScript + Tailwind + App Router + src/)
Set-Location E:\Divaparadises\apps
npx create-next-app@latest divaparadises-web `
  --ts --tailwind --eslint --app --src-dir `
  --import-alias "@/*" --use-npm --disable-git --yes

# 3) ติดตั้ง dependencies (ถ้าโคลนใหม่)
Set-Location E:\Divaparadises\apps\divaparadises-web
npm ci
```

## 4) Development

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web
npm run dev      # http://localhost:3000
```

| คำสั่ง | หน้าที่ |
|---|---|
| `npm run dev` | dev server (Turbopack) |
| `npm run build` | production build |
| `npm run start` | รัน build ที่สร้างแล้ว |
| `npm run lint` | ESLint |
| `npm run verify` | รวม quality gate: `db:validate` → `lint` → `build` → `tsc --noEmit` |
| `npm run supabase:check` | ตรวจการเชื่อมต่อ Supabase (auth health + storage) |
| `npm run db:*` | เครื่องมือ Prisma ฝั่ง dev (`validate` / `generate` / `status` / `migrate` / `push` / `seed` / `studio`) — ⏳ ไม่เกี่ยวกับ runtime ของแอป |

## 5) Verification steps

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web

# 0) รวมทุกขั้นด้วยคำสั่งเดียว (แนะนำ)
npm run verify

# 1) lint ผ่าน
npm run lint

# 2) type check ผ่าน (TypeScript strict)
npx tsc --noEmit

# 3) production build ผ่าน
npm run build

# 4) dev server เปิดได้
npm run dev   # เปิด http://localhost:3000 ต้องเห็นหน้า landing page ของ Divaparadises (มีสไตล์ Tailwind ครบ)
```

ตรวจสถานะ **Prisma (⏳ เครื่องมือ dev — แอปไม่เรียกใช้)**:

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web

# 1) แพ็กเกจต้องมี (ใช้เป็นเครื่องมือ dev/CLI: db:validate / db:seed / db:studio)
Select-String -Path .\package.json -Pattern 'prisma','@prisma/client'   # ต้องพบ
Test-Path .\prisma                                                     # ต้องได้ True

# 2) แต่ต้องไม่มีโค้ดแอปที่เรียก Prisma Client (สถานะ ⏳ = ยังไม่ผูกกับ runtime)
Get-ChildItem .\src -Recurse -Include *.ts,*.tsx |
  Where-Object { $_.FullName -notmatch '\\generated\\' } |
  Select-String -Pattern 'prisma'                                      # ต้องไม่พบ
```

ตรวจว่า **PostgreSQL พร้อมใช้งาน** → คำสั่งทั้งหมดอยู่ในหัวข้อ 7

ตรวจว่า **Tailwind CSS ทำงานได้จริง** (ไฟล์ที่เกี่ยวข้อง):

```text
apps\divaparadises-web\
├── package.json                              # tailwindcss 4.3.5 + @tailwindcss/turbopack 4.3.5 (devDependencies)
├── next.config.ts                            # turbopack.rules: "*.css" -> loader "@tailwindcss/turbopack" (ห้ามใส่ as: "*.css")
├── tailwind.config.mts                        # JS config เสริม: theme.extend + plugins (typed ด้วย Config ของ tailwindcss)
└── src\app\
    ├── tailwind.css                          # Tailwind entry: @import "tailwindcss" + @config + @theme + @keyframes (สี/อนิเมชันแบรนด์)
    ├── globals.css                           # @import "./tailwind.css"; + base ของเอกสาร (html / body / ::selection)
    └── layout.tsx                            # import "./globals.css"
```

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web

# 1) แพ็กเกจ Tailwind ต้องถูกติดตั้ง
npm ls tailwindcss @tailwindcss/turbopack            # ต้องเห็น 4.3.5 ทั้งคู่

# 2) build แล้วต้องมีไฟล์ CSS ที่คอมไพล์ Tailwind ออกมา
npm run build
Get-ChildItem .\.next\static\chunks -Filter *.css | Select-Object Name, Length

# 3) ตรวจว่ามี utility/theme ของโปรเจกต์อยู่ใน CSS ที่ build แล้ว
$css = Get-Content (Get-ChildItem .\.next\static\chunks -Filter *.css)[0].FullName -Raw
'--color-brand   : ' + $css.Contains('--color-brand')
'.bg-ink         : ' + $css.Contains('.bg-ink')
'.text-paper     : ' + $css.Contains('.text-paper')
'animate-orbit   : ' + $css.Contains('animate-orbit')
# ต้องได้ True ทุกบรรทัด
```

ตรวจว่า **frontend stack ของ Home Page** ติดตั้งครบ:

```powershell
npm ls framer-motion three @react-three/fiber @react-three/drei gsap @gsap/react @types/three
# ต้องเห็น: framer-motion 14.14.0 | three 0.187.0 | @react-three/fiber 9.8.2
#           @react-three/drei 10.7.9 | gsap 3.15.1 | @gsap/react 2.1.2 | @types/three 0.187.0
```

## 6) สถานะปัจจุบัน (อัปเดต 2026-12-03)

### 6.0) ภาพรวมรายส่วน

| ส่วน | สถานะ | หมายเหตุ |
|---|---|---|
| **Supabase (Auth + DB)** | ✅ ใช้งานแล้ว | `@supabase/ssr` + `@supabase/supabase-js` · ตาราง `profiles`, `notes` · RPC `check_username_available` · project `otexdelnzlfzaqvjnbkt` |
| **Auth pages** | ✅ ใช้งานแล้ว | `/auth/login` · `/auth/register` · `/auth/register/success` · `/auth/forgot-password` · `/auth/update-password` · `/auth/error` · `/auth/callback` · `/auth/confirm` (แทนชุด `sign-up*` เดิมแล้ว) |
| **Register** | ✅ ใช้งานแล้ว | username check real-time (`useUsernameCheck`), avatar preview, country selector พร้อมธง SVG |
| **Home page** | ✅ ใช้งานแล้ว | Hero (GSAP + Framer) · 3D cosmic background (lazy) · Novel Shelf · Featured Novel/Music · Cinematic Banner · Gifts · Statistics |
| **Layout + Footer** | ✅ ใช้งานแล้ว (2026-12-03) | `<PlatformFooter />` mount ครั้งเดียวใน `app/layout.tsx` + `<Footer />` แม่แบบ (`variant` / `tone`) + ปีลิขสิทธิ์อัตโนมัติ |
| **Profile / Dashboard** | ✅ ใช้งานแล้ว (baseline) | `/profile` (ฟอร์มแก้ไข + `PATCH /api/profile`) · `/dashboard` (overview) · `/dashboard/inventory` (คลังไอเทมจริงจาก Supabase) — เมนู wallet/music/settings ยังเป็น ⏳ placeholder |
| **Legal / Support** | ✅ ใช้งานแล้ว | `/terms` · `/privacy` · `/support` (เนื้อหายังเป็นฉบับร่าง) |
| **Novel system** | 🧪 ทดลอง (โค้ด + Migration applied) | Public Reader `/novels` · `/novels/[slug]` · `/novels/[slug]/[chapterSlug]` + Owner Studio `/dashboard/novels` — Migration N1.9G fidelity **APPLIED + verified** 2026-12-09 · seed 3 เรื่อง/6 ตอน แล้ว · Home ใช้ `getPublishedNovels()` จริง (DB) ผ่าน `Suspense` + fallback mock · Navbar เพิ่ม dropdown Reader/Writer · ดูหัวข้อ **6.3)** และ `docs/NOVELS_ROADMAP_V1.md` |
| **Admin / Owner** | 🧪 ทดลอง (A0 implemented + verified 2026-12-09) | `/admin` (Owner Console A0 — `requireStaff(90)`, สถิติ roles/user_roles, ตาราง roles) · เมนู Admin ใน sidebar เฉพาะ staff · `proxy.ts` Guard `/admin/*` + `Cache-Control: private, no-store` · anon → 307 login · Owner → 200 console+เมนู Admin · USER → ไม่ leak data |
| **Deploy** | ✅ ใช้งานแล้ว | Vercel `divaparadises-main` + GitHub Actions (`ci.yml`, `deploy-after-ci.yml`, `vercel-deploy.yml`) |
| **PostgreSQL local + Prisma 7.10.1** | ⏳ ยังไม่ได้ใช้งาน (runtime) | ใช้เป็นเครื่องมือ dev/CI เท่านั้น (`db:validate`, `db:seed`, `db:studio`) — **ไม่มีโค้ดแอปเรียก Prisma** |
| **Storage (Supabase buckets)** | ⏳ ยังไม่ได้ใช้งาน | ยังไม่มี bucket และยังไม่มีฟีเจอร์อัปโหลด (ภาพทั้งหมดอยู่ใน `public/`) |
| **`features/` · `services/`** | ⏳ ยังไม่ได้ใช้งาน | เตรียมโครงไว้ (`.gitkeep`) รอโมดูล novel/reader/studio และ data-access layer |
| **`protected` page** | 🧪 กำลังทดลอง | หน้าทดสอบ session ที่เหลือจาก template Supabase (ไม่ได้ลิงก์จากเมนู) |

### 6.1) ระบบที่ยังไม่ได้ใช้งาน (รอการพัฒนาถึงคิว)

> ทั้งหมดนี้ **ไม่ถูกลบ** — เก็บไว้ตามแผนเดิม และจะเลื่อนเป็น 🧪 → ✅ เมื่อระบบรองรับ

| รายการ | สถานะ | เหตุที่ยังไม่ใช้ | เงื่อนไขที่จะใช้งานได้ |
|---|---|---|---|
| โมเดล Prisma `Account` · `Wallet` · `Transaction` · `RateLimit` · `VerificationToken` · `Profile` (local) | ⏳ | ระบบ auth/db หลักย้ายไป Supabase แล้ว (เดิมใช้ HMAC + Prisma) | ตัดสินใจ single source of truth (ดู `docs/supabase-audit.md`) แล้วผูก repository layer |
| `zod` | ✅ **ย้ายไป ✅ แล้ว** (ตาม 2.0) | (อัปเดต 2026-12-08: ใช้จริงใน `src/lib/content/validate/schema.ts` — ดู `test:content`) |
| `src/features/*` | ⏳ | ยังไม่เริ่มโมดูล novel / reader / studio | เริ่มฟีเจอร์แรก → สร้างโมดูลจริง |
| `src/services/*` | ⏳ | ยังดึงข้อมูลตรงใน `lib/supabase/*` | เมื่อมี data-access layer ที่แยกจาก UI |
| Wallet · Gifts (ส่งของขวัญจริง) · Novel editor (ตอนนี้เป็น textarea JSON + metrics/catalog mock) · Music studio · AI music | ⏳ / 🧪 | Wallet ยังเป็น placeholder "Coming soon" (`/dashboard/wallet` → `SectionPlaceholder`) · Novel editor มี UI แล้วแต่ข้อมูล mock ยังไม่ผูก DB จริง | พัฒนา backend + storage ก่อน |
| Supabase Storage buckets (`novel-covers`, `novel-assets`) | ⏳ | **bucket `novel-covers` ยังไม่สร้าง** (ตาม `docs/NOVELS_READER_N1_9G_APPLY_RECORD.md`) · ปกที่ใช้ตอนนี้เป็นไฟล์ในเครื่อง `/public/novel-covers/*.jpg` · `next.config.ts` มี `remotePatterns` รองรับ URL จาก Supabase Storage แล้ว (read host จาก `NEXT_PUBLIC_SUPABASE_URL`) | เปิด bucket + RLS + ฟอร์มอัปโหลด (ขั้นแยก) |
| Comic Studio · Movies / Movies Studio · Shop / Daily Check-in · Community (หน้าจริง) · AI Avatar (1:1 / I2I / GIF) · Follow · แจ้งเตือนใน navbar | ⏳ | ไม่มี route / component จริงใน `src/app` (มีเพียงลิงก์ anchor `#featured-novel`, `#quick-access`, `#statistics` และคำว่า "Notification preferences" ใน placeholder) | เริ่มฟีเจอร์แรก → สร้าง route + UI จริง |
| Google Flow SDK (`flow-sdk`) | ⏳ | **ไม่อยู่ใน `package.json`** (ตรวจแล้ว) | ติดตั้งแพ็กเกจ + ผูกฟีเจอร์จริงก่อน |
| `video/gif/Star.mp4` · `gifts/scene-03.jpg` · ฟอนต์ `Kanit`/`Prompt`/`helvetiker` | ⏳ | ยังไม่มีโค้ดเรียกใช้ | ผูกกับ auth hero / OG image / `next/font/local` / `Text3D` |
| `/auth/sign-up`, `/auth/sign-up-success`, `/login`, `/register` (path เดิม) | ⏳ เลิกใช้ | ถูกแทนด้วย `/auth/register` + `/auth/login` (redirect) | — |

### 6.2) ตั้งค่าที่ต้องทำต่อ / ข้อจำกัดที่ทราบ

- ⚠️ **Supabase Dashboard**: Site URL / Redirect URLs (`/auth/callback`, `/auth/confirm`, `/auth/update-password`), Email Templates (token_hash), Custom SMTP, provider Facebook/X
- ⚠️ **โดเมน `divaparadises.com`** ยังไม่ผูกกับ Vercel (DNS)
- ⚠️ **Build gate ยังไม่ผ่าน** (ณ 2026-12-03): `npm run build` รายงาน
  `Conflicting route and page at /auth/login: route at /auth/login/route and page at /auth/login/page`
  → ต้องเลือกอย่างใดอย่างหนึ่งในงาน auth refactor ที่ยังไม่ commit (ยังไม่แก้ในรอบนี้ เพราะเป็นการตัดสินใจเชิงฟีเจอร์)
  ผลคือ `npm run verify` (ที่รวม `build`) ยังไม่ผ่าน แม้ `lint` และ `tsc` ผ่าน 0 ทั้งคู่
- ⚠️ `turbo.json` / `ci.yml` ยังประกาศ `AUTH_SECRET` และ `DATABASE_URL` ซึ่ง **ไม่มีโค้ดแอปอ่านแล้ว** (เหลือใช้กับ Prisma CLI) — ยังไม่ลบ รอตรวจ CI อีกครั้ง
- ⚠️ `AI_AGENT_RULES.md` สั่งให้อ่าน `PROJECT_CANON.md` และ `AI_RULES.md` ซึ่ง **ไม่มีไฟล์เหล่านี้ในโปรเจกต์** — ยังไม่แก้ไฟล์กฎ (รอการยืนยัน) แหล่งข้อมูลจริงคือ `README.md` + `PROJECT_ENVIRONMENT_RULES.md`
- ⚠️ `docs/auth-testing.md` ยังอ้าง `scripts/auth-smoke.ps1`, `/api/auth/*`, `login-panel.tsx`, `auth-field.tsx` ที่ถูกลบไปแล้ว — เก็บไว้เป็นประวัติการทดสอบ (⏳) ยังไม่อัปเดตในรอบนี้

### 6.3) ระบบ Novel (Divaparadise Studio) — ✅ / 🧪 / ⏳

> หัวข้อที่ 2 ทบทวนภาพรวม Novel ใน DIVAPARADISES — เก็บข้อความโจทย์ทั้งหมดไว้ พร้อมป้ายสถานะรายข้อตามโค้ดจริง (ตรวจจาก `src/app`, `src/components`, `src/lib`, `package.json` และ `docs/NOVELS_READER_N1_9G_APPLY_RECORD.md`)
> **ฐานข้อมูลจริง (production Supabase `otexdelnzlfzaqvjnbkt`):** migration N1.9G **APPLIED ✅** + fidelity migration `20261209-novels-fidelity` **APPLIED ✅** (ตาราง `novels`/`chapters`/`bookshelf`/`reading_progress`/`follows`/`novel_comments`/`illustrations`/`unlocked_chapters`) · **seed 3 เรื่อง / 6 ตอน แล้ว** → Reader/Detail/Studio เห็นข้อมูลจริงได้

#### A) โครงสร้างกลุ่ม (หน้าแรก / โปรไฟล์ / แอดมิน / โซเชียล — route จริงที่ตรวจพบ)

| กลุ่ม | รายข้อ | Route / ไฟล์จริง | ป้าย |
|---|---|---|---|
| หน้าแรก | **คลังนิยายแนะนำ** | `src/components/sections/novel-shelf.tsx` + `src/lib/site-content.ts` (`novelShelf` 8 รายการ, ปก `/public/novel-covers/*.jpg`) | ✅ |
| | **ตัวกรองหมวดหมู่** | **ไม่มีตัวกรองใน `/novels` จริง** — หน้าคลังแสดง `novels` ทุกเรื่องที่ `is_published=true` เรียง `updated_at` DESC แต่ไม่มี UI กรองตาม `category`/genre | ⏳ (ไม่มี UI) |
| โปรไฟล์ | **เปลี่ยนชื่อ** | `/profile` + `PATCH /api/profile` (`src/app/api/profile/route.ts`) · `displayName`/`accountName`/`username` | ✅ |
| | **เลือกอวตาร** | `src/components/profile/ImageUploader.tsx` (avatar/cover, `uploadProfileImage`) · `profiles.avatar_url` | ✅ |
| | **AI Avatar (1:1 / I2I / GIF)** | ไม่มี AI generation จริง — มีเพียงอัปโหลดรูปธรรมดา | ⏳ |
| Admin / Owner | **ควบคุมคลังนิยาย** | `/admin` (Owner Console A0 — `requireStaff(90)`, สถิติ roles/user_roles, ตาราง roles) + `/dashboard/novels` (Novels Studio staff) + `proxy.ts` ป้องกัน `/admin/*` | 🧪 (ข้อมูลนิยายใน Studio คือ **mock** จาก `src/lib/dashboard/novels.ts`) |
| | **จัดการคลังนิยายจริง (CRUD)** | ไม่มีปุ่มบันทึกจริง — `OwnerNovelsPage.tsx` ใช้ mock metrics/catalog/chapter | ⏳ |
| โซเชียล | **Follow** | ไม่พบปุ่ม/ระบบติดตามผู้เขียนหรือเรื่อง | ⏳ |
| | **Community** | มีเพียงลิงก์ anchor (`navLinks: Community → #quick-access`) — ไม่มีหน้า community จริง | ⏳ |
| | **แจ้งเตือนใน navbar** | `src/components/layout/navbar.tsx` ไม่มีไอคอน/รายการแจ้งเตือน (มีเฉพาะ session/owner links/sign-out) | ⏳ |
| | **Wallet / Top Up / QR** | `/dashboard/wallet` → `SectionPlaceholder` ("Coming soon") · `WalletSummary.tsx` ระบุว่า **ยังไม่ผูกกับ Supabase** → ไม่แสดงยอดเงินปลอม | ⏳ |
| | **Inventory** | `/dashboard/inventory` ใช้ `getInventory(user.id)` จริงจาก Supabase + `InventoryBrowser` (กรอง category/rarity/ค้นหา/sort) | ✅ |

#### B) กลุ่ม Reader — หน้านิยาย / สารบัญ / อ่านเนื้อหา (route จริง)

| Route | ฟอนก์ชัน | ป้าย |
|---|---|---|
| `/novels` | คลังนิยายที่เผยแพร่ (`getPublishedNovels`) — ปก `next/image` + สถานะ (`ongoing/completed/draft/archived`) + `category` + synopsis · fallback "ยังไม่มีนิยายที่เผยแพร่" | 🧪 (route ใช้ได้ แต่ DB ว่าง) |
| `/novels/[slug]` | หน้าจริงของนิยาย: โปสเตอร์ปก (fallback ตัวอักษร) · เนื้อเรื่อง · สารบัญ (ตอน `status=published`, เรียง `order_index`) · ปุ่ม "เริ่มอ่าน" → ตอนแรก | 🧪 |
| `/novels/[slug]/[chapterSlug]` | เนื้อหาตอน + prev/next navigation · render ด้วย `RichText` (whitelist blocks/marks, ห้าม `dangerouslySetInnerHTML`, ห้าม MDX/raw HTML) จาก `src/lib/content` | 🧪 |
| **ปรับขนาดตัวอักษร / ระยะบรรทัด / โหมดสีอ่าน** | **อยู่ฝั่ง editor (ฝ่ายเขียน) ไม่ใช่ reader** — `ChapterEditor.tsx` มี slider font size 14–20px, lineHeight 1.6, โหมดสี 3 แบบ (Bright White / Warm Sepia / Dark Velvet) สำหรับ preview ขณะเขียน — **reader ปัจจุบันไม่มี control เปลี่ยนขนาดตัวอักษร/ธีม** | 🧪 (editor) / ⏳ (reader control) |
| **ฟังเสียงอ่าน (TTS)** | `TtsPlayer.tsx` (Web Speech API `speechSynthesis`: เลือกเสียง, speed, pitch, play/pause/stop, highlight) อยู่บนหน้า Owner Studio ไม่ได้อยู่บน reader — **มิใช่ AI narrator service** | 🧪 |

#### C) กลุ่ม Studio — Writer / Comic / Movies / Shop

| Studio | ฟีเจอร์ | ป้าย | หลักฐาน |
|---|---|---|---|
| **Writer Studio** (`/dashboard/novels`, staff) | เขียนตอน | 🧪 | `ChapterEditor` เป็น **textarea JSON** (ProseMirror doc) ไม่ใช่ Tiptap — ไม่มีปุ่ม Save/Publish จริง |
| | สร้างปกด้วย AI | ⏳ | ไม่มี AI cover generation — มีเพียง upload ตกแต่งฉาก (`Scene illustrations`, accept png/jpeg) |
| | ตั้งราคา | ⏳ | ไม่มี UI/column ราคาใน Studio |
| **Comic Studio** | — | ⏳ | ไม่มี route ใน `src/app` |
| **Movies / Movies Studio** | — | ⏳ | ไม่มี route ใน `src/app` |
| **Shop / Daily Check-in** | — | ⏳ | ไม่มี route; มีเพียง `giftItems` (ราคาแสดงบนหน้าแรก) |

#### D) Tech Stack — ไฟล์ติดตั้งจริง (ตรวจจาก `package.json`)

| ส่วน | สถานะ | หมายเหตุ |
|---|---|---|
| **Next.js 16.4.6** | ✅ | App Router + Turbopack · `cacheComponents` + `partialPrefetching` + `reactCompiler` |
| **React 19.3.0** | ✅ | — |
| **Tailwind CSS 4.3.5** | ✅ | `@tailwindcss/turbopack` (ไม่ใช้ PostCSS) |
| **Lucide React `^1.85.0`** | ✅ | มีใน dependencies (ไอคอนมาตรฐาน) |
| **Google Flow SDK (`flow-sdk`)** | ⏳ | **ไม่มีใน `package.json`** — ยังไม่ติดตั้ง/ไม่ผูกฟีเจอร์ |
| **zod `^4.6.7`** | ✅ | ใช้ validate Rich Text JSON (`schema.ts`) + tests (`test:content`) |
| **Supabase `@supabase/ssr` + `@supabase/supabase-js`** | ✅ | auth + DB + RPC `has_role_level` (ตรวจ staff) |
| **Vercel Analytics `^2.0.1`** | ✅ | มีใน dependencies |
| **Prisma 7.10.1** | ⏳ | เครื่องมือ dev/CLI เท่านั้น |

#### E) กติกา Next.js 16 สำหรับโมดูลนิยาย (อ้างอิงของเดิมในโปรเจกต์)

| กติกา | วิธีที่โปรเจกต์ทำตอนนี้ | ห้ามทำ |
|---|---|---|
| Middleware เป็น **`proxy.ts`** (ไม่ใช่ `middleware.ts`) | `src/proxy.ts` export `proxy` + `config.matcher` ครอบ `/dashboard/:path*`, `/profile/:path*`, `/admin/:path*`, `/auth/:path*`, `/protected` · ป้องกัน `/admin/*` + `Cache-Control: private, no-store` | อย่าคิดว่า `src/lib/middleware.ts` คือ entrypoint — เป็นแค่ helper `updateSession` |
| **`cacheComponents: true`** · ห้าม `export const dynamic` / `revalidate` | หน้านิยายใช้ `<Suspense>` ครอบ async shell (เช่น `NovelsPage` → `NovelsContent`) · หน้าอื่นใช้ `export const instant = false` (auth/admin/notes) — **novels ยังไม่ใช้ `instant = false`** | อย่าใช้ `export const dynamic` (Turbopack error) |
| **`params` เป็น Promise** | หน้านิยายทุกหน้า `await params` ก่อนเรียก query | อย่าอ่าน `params.slug` ตรง ๆ |
| ห้าม `new Date()` / `Date.now()` ตอน prerender | มี `ClientFormattedDate` (`useSyncExternalStore` + `useCallback`) แสดงวันที่ฝั่ง client | อย่าเรียก `new Date()` ใน server component |
| รูปภาพต้องใช้ **`next/image`** | ปกนิยายใน `/novels` และ `/novels/[slug]` ใช้ `next/image` แล้ว (fill + `sizes`, `priority` บน detail) · `next.config.ts` มี `images.qualities: [72,75,90]` + `remotePatterns` (URL object, อ่าน host จาก `NEXT_PUBLIC_SUPABASE_URL`, path `/storage/v1/object/public/**`) | ห้ามใช้ `<img>` + `eslint-disable` |
| Client component ที่ต้องตรวจ `window` ห้าม **`typeof window` ตอน render** | ใช้ `useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot=false)` (ดู `client-date.tsx`, `TtsPlayer.tsx`) | ห้าม `typeof window` ตอน render → hydration mismatch · ห้าม `setState` ใน `useEffect` |
| แสดงข้อมูลจาก DB ที่ยังว่าง | ตารางว่าง (0 แถว) → หน้าคลัง/detail แสดง "ยังไม่มีนิยายที่เผยแพร่" ไม่ใช่ mock — **ห้ามแปะ mock ลง Reader จริง** (mock อยู่เฉพาะ Owner Studio) | อย่าแสดงตัวเลข/ยอดเงินปลอม |

## 7) Local PostgreSQL (ติดตั้งแล้ว 2026-12-01)

> **สถานะ: ✅ ใช้งานแล้ว (เครื่องมือ dev)** — เป็นฐานข้อมูลสำหรับ Prisma CLI/seed/studio บนเครื่องนี้ ไม่ได้ถูกเรียกจาก runtime ของแอป (แอปใช้ Supabase)
>
> คู่มือเต็ม + คำสั่งทั้งหมด: [`docs/postgresql-setup.md`](docs/postgresql-setup.md)

| รายการ | ค่า |
|---|---|
| เวอร์ชัน | **PostgreSQL 18.4** (x86_64-windows, 64-bit) |
| โหมดติดตั้ง | **portable binaries** (ไม่ต้องสิทธิ์ Administrator, ไม่ได้ลงเป็น Windows service) |
| Binaries | `E:\Divaparadises\database\PostgreSQL\pgsql` |
| Data directory | `E:\Divaparadises\database\PostgreSQL\data` |
| Logs | `E:\Divaparadises\database\PostgreSQL\logs` |
| Host / Port | `localhost` / `5432` |
| Database | `divaparadises_db` (owner `divaparadises_admin`, UTF8, template0) |
| App user | `divaparadises_admin` — LOGIN + CREATEDB, **ไม่ใช่ superuser** |
| Superuser | `postgres` (ใช้เฉพาะงาน admin) |
| Auth | `scram-sha-256` (md5 ปิด) |
| Credentials | `database/postgres-credentials.txt` — **อยู่ใน `.gitignore` แล้ว ห้าม commit** |

**สคริปต์ช่วยใช้งาน** (อยู่ที่ `E:\Divaparadises\database\PostgreSQL\`)

| ไฟล์ | หน้าที่ |
|---|---|
| `start-postgres.cmd` | เริ่ม server (`pg_ctl start`) |
| `stop-postgres.cmd` | หยุด server (`pg_ctl stop -m fast`) |
| `status-postgres.cmd` | ดูสถานะ + PID |
| `psql.cmd` | เปิด psql เป็น `divaparadises_admin` บน `divaparadises_db` |

**คำสั่งตรวจสอบ**

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'
& "$B\pgsql\bin\psql.exe" --version
cmd /c "$B\status-postgres.cmd"
Test-NetConnection localhost -Port 5432
& "$B\pgsql\bin\psql.exe" -h localhost -U postgres -d postgres -c "SELECT datname FROM pg_database WHERE datistemplate = false;"
& "$B\pgsql\bin\psql.exe" -h localhost -U postgres -d postgres -c "\du"
```

**คำสั่งเชื่อมต่อ**

```powershell
# 1) เข้าใช้งานในชื่อ app user (จะถามรหัสผ่าน)
cmd /c "E:\Divaparadises\database\PostgreSQL\psql.cmd"

# 2) ระบุรหัสผ่านผ่าน env (แทน <APP_PASSWORD> ด้วยค่าจาก database/postgres-credentials.txt)
$env:PGPASSWORD = '<APP_PASSWORD>'
& "E:\Divaparadises\database\PostgreSQL\pgsql\bin\psql.exe" -h localhost -p 5432 -U divaparadises_admin -d divaparadises_db
```

Connection URL (เก็บไว้ใช้ตอนติดตั้ง Prisma ในอนาคต — รอบนี้ยังไม่ติดตั้ง):

```text
postgresql://divaparadises_admin:<APP_PASSWORD>@localhost:5432/divaparadises_db?schema=public
```

> ⚠️ ไม่ได้ลงเป็น Windows service (ต้องใช้สิทธิ์ Administrator) → **หลังรีบูตเครื่องต้องรัน `start-postgres.cmd` เอง**
> ถ้าต้องการให้เริ่มอัตโนมัติ: เปิด PowerShell แบบ *Run as administrator* แล้วรัน
> `& "E:\Divaparadises\database\PostgreSQL\pgsql\bin\pg_ctl.exe" register -N postgresql-divaparadises -D "E:\Divaparadises\database\PostgreSQL\data"`

---

## 8) Prisma ORM (ติดตั้งแล้ว 2026-12-01)

> **สถานะ: ⏳ ยังไม่ได้ใช้งานใน runtime** — ไม่มีไฟล์ใน `src/` (ยกเว้น `src/generated/prisma`) ที่ import Prisma Client; ใช้เป็นเครื่องมือ dev/CI (`db:validate`, `db:seed`, `db:studio`) เท่านั้น รอการตัดสินใจ single source of truth กับ Supabase
>
> คู่มือเต็ม: [`docs/prisma-setup.md`](docs/prisma-setup.md)

| รายการ | ค่า |
|---|---|
| Prisma CLI | **7.10.1** (dev) — *ไม่ใช้ `latest` เพราะตอนนี้ชี้ไป `8.0.0-rc.36` (RC)* |
| Prisma Client | **7.10.1** |
| Driver adapter | `@prisma/adapter-pg` **7.10.1** + `pg` **8.23.1** (Prisma 7 = Rust-free ต้องใช้ adapter) |
| dotenv | **18.0.10** (Prisma 7 ไม่ auto-load `.env`) |
| Schema | `apps/divaparadises-web/prisma/schema.prisma` |
| Config | `apps/divaparadises-web/prisma7.config.ts` |
| Env | `apps/divaparadises-web/.env` → `DATABASE_URL` (gitignored + ACL จำกัด) |
| Client output | `apps/divaparadises-web/src/generated/prisma` (gitignored + eslint-ignored) |
| Models | **7 โมเดล**: `Role` · `Account` · `Wallet` · `Transaction` · `Profile` · `VerificationToken` · `RateLimit` — 10 migrations (ล่าสุด `20261203195000_rename_member_to_account`) |
| Seed | `prisma/seed.ts` (`tsx`) → `ADMIN`, `MODERATOR`, `USER` |

**คำสั่งที่ใช้บ่อย**

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run db:validate` | ตรวจ schema |
| `npm run db:generate` | generate Prisma Client |
| `npm run db:status` | ตรวจการเชื่อมต่อ + สถานะ migration |
| `npm run db:migrate -- --name <name>` | สร้าง + apply migration (เมื่อมี model) |
| `npm run db:push` | sync schema → DB โดยไม่สร้าง migration |
| `npm run db:seed` | รัน seed (`ADMIN` / `MODERATOR` / `USER` — upsert, idempotent) |
| `npm run db:studio` | เปิด Prisma Studio |

**ผลตรวจการเชื่อมต่อ (รันจริง)**

- `db:validate` → `The schema at prisma\schema.prisma is valid 🚀` (exit 0)
- `db:generate` → `✔ Generated Prisma Client (7.10.1) to .\src\generated\prisma in 23ms`
- `db:status` → `Datasource "db": PostgreSQL database "divaparadises_db", schema "public" at "localhost:5432"`
- `db execute --stdin` → `Script executed successfully.`
- **Prisma Client + adapter ใน Next runtime** (route ชั่วคราว `GET /api/db-check`) → HTTP 200
  ```json
  { "version": "PostgreSQL 18.4 … 64-bit", "db": "divaparadises_db", "user": "divaparadises_admin", "port": 5432 }
  ```
  (ลบ route ชั่วคราวแล้วหลังตรวจเสร็จ)

> ⚠️ `npm audit` รายงาน 3 high (ReDoS ใน `effect ≤ 3.22.0`) เป็น **dev-only** ผ่าน `prisma` CLI → ไม่กระทบ production; **อย่า** `npm audit fix --force` เพราะจะดาวน์เกรด Prisma เป็น 6.12.0 (breaking)

---

## 9) Version history (Changelog)

### 2026-12-09 — Navbar Reader/Writer dropdowns + Home เชื่อม DB จริง + Writer Studio prerender fix · 🧪 ทดสอบผ่าน

ตามคำสั่ง "ไม่ลบโครงสร้างเก่า แต่เพิ่มลิงค์ให้เชื่อมต่อตามระบบ":

**ไฟล์ที่แก้**
- `src/components/layout/navbar.tsx` — เพิ่ม `ChevronDownIcon` dropdown **Reader** (`/novels`, กรองสถานะ, อ่านล่าสุด, เขียนนิยาย) + dropdown **Writer** (`/dashboard/novels`, `/dashboard`, `/profile` — disabled ถ้าไม่มี session) · Desktop hover/click/`aria-expanded` + ปิดเมื่อคลิกนอก/`Esc` · Mobile accordion แยก Reader/Writer + hint "ต้องล็อกอินก่อน"
- `src/app/page.tsx` — Home: `NovelShelf` mock เดิมคงเป็น fallback · เพิ่ม `HomeNovelShelf`/`HomeFeatured` ดึง `getPublishedNovels()` จริง (DB) ผ่าน `Suspense` + `connection()` (ใช้จริงก่อน ถ้ามีข้อมูล) สูงสุด 8 เรื่อง · `FeaturedNovel` รับ novel จริง (ปก/ชื่อ/เรื่องย่อ/เรตติ้ง/ตอน/ลิงก์อ่านจริง)
- `src/components/sections/novel-shelf.tsx` · `src/components/dashboard/owner-novels/WriterStudioForm.tsx` · `src/lib/dashboard/novels.ts` · `src/components/layout/DashboardLayout.tsx` — `navLinks.novels → /novels` · `quickAccess.novels → /novels` · `wallet → /dashboard/novels` · `footerLinks` + คลังนิยาย/Writer Studio · sidebar เพิ่ม "คลังนิยาย (Reader)" `/novels` + "Writer Studio"
- `src/app/dashboard/novels/page.tsx` — เพิ่ม `await connection()` → ไม่ติด `Date.now()` prerender
- `src/lib/novels/library.ts` — `getPublishedNovels(status?)` รับพารามิเตอร์สถานะ (server filter)
- `src/lib/supabase/inventory.ts` — `uploadNovelCover` คืน `{ok, error}` (ไม่กลืน error) · path `${user.id}/...` ตรง storage policy เดิม · revalidate `/dashboard/novels` + `/novels`
- `src/app/support/page.tsx` — แก้ลิงก์ตาย `/verify-email` → ข้อความในหน้าจริง

**ผลทดสอบ (รันจริง 2026-12-09):** `type-check`=0 · `eslint` (ไฟล์ที่แตะ)=0 · `build`=0 (Compiled successfully, 31 routes) · Runtime dev :3000: `/` 200 · `/novels` 200 · `/novels?status=ongoing` 200 · `/novels/obsidian-crown` 200 · `/novels/obsidian-crown/chapter-1` 200 · `/support`·`/terms`·`/auth/login` 200 · `/dashboard/novels` 307 (guard anon)

**ค้าง:** บันทึก/เพิ่มตอน/อัปโหลดปก ต้อง login staff บนเบราว์เซอร์จริง · ยังไม่ commit/push (รอ "อนุมัติ commit")

---

### 2026-12-09 — A0 Admin foundation (guard + /admin overview + staff nav) · 🧪 ผ่าน tsc/lint/build + ทดสอบ production

**ไฟล์ใหม่ / แก้**
- `src/app/admin/page.tsx` (ใหม่) · `src/lib/supabase/guards.ts` (ใหม่) · `DashboardLayout` (เมนู Admin + `isStaff`) · `src/proxy.ts` (guard `/admin/*` + `Cache-Control: private, no-store`)

**ผลทดสอบ production:** anon `/admin` → **307 → /auth/login?from=/admin** · Owner `/admin` → **200** (`Owner Console` + เมนู Admin ทั้ง `/admin` และ `/dashboard`) · `Cache-Control: private, no-store` · USER `/admin` → ไม่มี `OwnerConsole`/`AdminNav` (ไม่ leak data) · no-store

**ค้าง/ปรับปรุงได้:** non-staff ได้ 200 (streaming) ไม่ใช่ 404 — ปลอดภัยแต่ควรทำ HTTP-level 404/redirect ในอนาคต · ยังไม่มี user management/audit (A1/A2)

---

### 2026-12-09 — N1.9G Novels fidelity migration APPLIED + verified · 🧪 applied — รอผู้ใช้ยืนยันผลรวม

**DB (migration APPLIED + seed):**
- `docs/sql/20261209-novels-fidelity-up.sql` apply ผ่าน `psql --single-transaction` (exit 0) · Dry-run up → down → rollback PASS · Post-verify P1–P7: 4 ตาราง · 8 policies · grants ถูก · RLS true · rows 0 · roles/user_roles/profiles/auth ไม่เปลี่ยน · anon read 0 แถวไม่ error
- Seed 3 เรื่อง (6 ตอน) จาก `seedNovels.ts`: มงกุฎออบซิเดียนแห่งรัตติกาล · กระบี่หยกสะท้านภพ · รหัสพยากรณ์แห่งนีโอ-บางกอก
- ตาราง: `novels` · `chapters` · `bookshelf` · `reading_progress` · `follows` · `novel_comments` · `illustrations` · `unlocked_chapters` + rating trigger

**ไฟล์:** สร้าง `docs/NOVELS_READER_N1_9G_APPLY_RECORD.md` · up commit `488bce6` · up sha256 `E663A3DA…` · down sha256 `251A68AE…`

**ถัดไป:** สร้าง bucket `novel-covers` (แยกขั้น) → N1.10 Reader UI · พิจารณา W2 (updated_at trigger) · ไม่ deploy เพิ่ม

---

### 2026-12-08 — ระบบ Novel ครบ 100% (Flow → Next.js 16 + Supabase) · 🧪 ทดสอบผ่าน

พอร์ต **Divaparadise Studio (Google Flow)** ครบ 4 พอร์ทัล + migration fidelity + seed ลง monorepo ตาม `docs/NOVELS_ROADMAP_V1.md`

**Code (ผ่าน tsc/lint/build):**
- `ReaderStudio` → `ReaderStage` (ฟอนต์/บรรทัด/ธีม/TTS th-TH) · `HomePortal` (Featured + ค้นหา + กรองหมวด) · `BookDetail` (ป้ายราคา ฟรี/เหรียญ/฿ + bookmark + อ่านต่อ + follow + comment/rating) · `WriterStudio` (Supabase CRUD จริง แทน mock)
- Server Actions: `saveNovel` · `addChapter` · `deleteChapter` · `toggleBookmark` · `markReading` · `toggleFollow` · `addComment`
- Helpers: `slugifyTitle()` · `plainTextToDoc()` · `docToPlainText()`

**DB (migration APPLIED + seed):**
- `docs/sql/20261209-novels-fidelity-up/down.sql` + rating trigger: `novels` +`author_name`/`views`/`rating_sum`/`rating_count` · `chapters` +`pricing_type`/`price_amount` · ตารางใหม่ `follows` · `novel_comments` · `illustrations` · `unlocked_chapters` + RLS
- Seed 3 เรื่อง (6 ตอน) จาก `seedNovels.ts`: มงกุฎออบซิเดียนแห่งรัตติกาล · กระบี่หยกสะท้านภพ · รหัสพยากรณ์แห่งนีโอ-บางกอก

**ผลทดสอบ (รันจริง):** `type-check`=0 · `lint`=0 · `build`=0 · migration dry-run/apply=0 · seed = 3 novels / 6 chapters

### 2026-12-08 — Novel system group + Next.js 16 covers + TtsPlayer fix · 🧪 ทดสอบผ่าน

> เก็บข้อความโจทย์ Novel ทั้งหมดไว้ใน `6.3)` พร้อมป้ายรายข้อตามโค้ดจริง (อ่านอย่างเดียวจาก `src`, `package.json`, `docs/NOVELS_READER_N1_9G_APPLY_RECORD.md` ก่อนเขียน) และปรับโค้ดส่วนปก/TTS ให้เข้ากับ Next.js 16

**ไฟล์ที่แก้**

| ไฟล์ | สิ่งที่แก้ |
|---|---|
| `apps/divaparadises-web/src/app/novels/page.tsx` | `<img>` → `next/image` (`fill` + `sizes="45vw/30vw/260px"`, alt ภาษาไทย) ลบ `eslint-disable @next/next/no-img-element` |
| `apps/divaparadises-web/src/app/novels/[slug]/page.tsx` | `<img>` → `next/image` (`fill` + `priority` + `sizes="200px"`) ลบ `eslint-disable` |
| `apps/divaparadises-web/next.config.ts` | เพิ่ม `images.remotePatterns` (ใช้ `URL` object — host อ่านจาก `NEXT_PUBLIC_SUPABASE_URL`, path `/storage/v1/object/public/**`, จำกัด bucket `novel-covers` public) · คง `qualities: [72,75,90]` |
| `apps/divaparadises-web/src/components/dashboard/owner-novels/TtsPlayer.tsx` | เปลี่ยนตรวจ `speechSynthesis` เป็น `useSyncExternalStore` (server snapshot = `false`) แทน `setState` ใน effect → ไม่ติด `react-hooks/set-state-in-effect` · ลบ `suppressHydrationWarning` ที่ไม่จำเป็น · ใช้ granular guard ใน voice list |
| `README.md` | ปรับแถว Next.js/React/zod ใน 2.0 · เพิ่ม Novel + Admin/Owner ใน 6.0 · เพิ่มรายการที่ยังไม่มี route (Comic, Movies, Shop, Community, AI Avatar, Follow, แจ้งเตือน, Flow SDK) ใน 6.1 พร้อมป้าย ⏳ · เพิ่มหัวข้อ **6.3) ระบบ Novel (Divaparadise Studio)** เก็บโจทย์ทั้งหมดพร้อมป้ายรายข้อ + กติกา Next.js 16 (proxy.ts, cacheComponents, params Promise, Date, next/image, hydration) · ซ่อมโครงสร้าง README ที่ซ้ำ |

**ผลทดสอบ (รันจริง 2026-12-08)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm run lint` | ✅ exit 0 (จุดที่ค้าง `TtsPlayer` หายไป) |
| 2 | `npm run type-check` (`tsc --noEmit`) | ✅ exit 0 |
| 3 | `npm run build` (Next 16.4.6, Turbopack, Cache Components) | ✅ exit 0 · `/novels`, `/novels/[slug]`, `/novels/[slug]/[chapterSlug]` เป็น ◐ Partial Prerender (ไม่ dynamic) |
| 4 | ตรวจ `<img>` ใน `src` | ✅ ค้นไม่พบ (เหลือแต่ comment) |
| 5 | ตรวจ bucket นิยาย | ⏳ `novel-covers` **ยังไม่สร้างใน Supabase** — ปกที่ใช้คือไฟล์ในเครื่อง `/public/novel-covers/*.jpg` |

**สิ่งที่ยังค้าง (ต่อจากรอบนี้)**

- bucket `novel-covers` ยังไม่สร้าง → แยกขั้นก่อนอัปโหลดปกจริง (ดู `docs/NOVELS_READER_N1_9G_APPLY_RECORD.md` ข้อ 5)
- Owner Studio (`/dashboard/novels`) ยังใช้ mock จาก `src/lib/dashboard/novels.ts` — ต้องผูก Supabase จริง (ตาราง `novels/chapters` ว่าง 0 แถว)
- Reader ยังไม่มีตัวกรองหมวดหมู่, เปลี่ยนขนาดตัวอักษร/ธีม, ปุ่ม Follow, แจ้งเตือนใน navbar
- ไม่ commit/push จนกว่าคุณจะอนุมัติ

> **หมายเหตุการอ่านประวัติ:** บันทึกก่อนวันที่ 2026-12-03 ถูกเก็บไว้ตามต้นฉบับ (ไม่ลบ/ไม่แก้เนื้อหาย้อนหลัง) จึงยังอ้างชื่อไฟล์/ระบบที่เปลี่ยนภายหลัง เช่น
> `tailwind.config.ts` → **`tailwind.config.mts`** · ระบบ auth HMAC + Prisma → **Supabase** · `/register` + `/register/success` → **`/auth/register` + `/auth/register/success`** · `/api/auth/*` และ `scripts/auth-smoke.ps1` **ถูกลบแล้ว**
> ดูสถานะล่าสุดของแต่ละส่วนได้ที่หัวข้อ **6) สถานะปัจจุบัน** และ **10) Growth Log**

### 2026-12-03 — Footer ระดับแพลตฟอร์ม (แม่แบบเดียวทุกหน้า) + ระบบป้ายสถานะใน README · ✅ ทดสอบผ่าน

> ที่มา: เริ่มจากขอ "ใส่ข้อความลิขสิทธิ์ท้ายเว็บ" → พัฒนาเป็น footer เล็กทุกหน้า + ปีอัตโนมัติ → รวมเป็นแม่แบบเดียว → ยกระดับเป็น **footer ระดับแพลตฟอร์ม** (mount ครั้งเดียว)
> ของที่ถูกแทนที่ (ข้อความลิขสิทธิ์แบบ hardcode รายหน้า) **ถูกลบเฉพาะจุดซ้ำ** แต่ประวัติทั้งหมดอยู่ในบันทึกนี้

**A) ไฟล์ใหม่**

| ไฟล์ | หน้าที่ | สถานะ |
|---|---|---|
| `src/components/layout/footer.tsx` | **แม่แบบ Footer** (presentational) — `variant="full" \| "compact"`, `tone="default" \| "iri"`, `showLinks`, `className` · บล็อกลิขสิทธิ์ใช้ร่วมทุก variant | ✅ |
| `src/components/layout/platform-footer.tsx` | ตัวติดตั้งระดับแพลตฟอร์ม (client, `usePathname()`) จับคู่ rule → variant/tone/className | ✅ |
| `src/components/ui/copyright-year.tsx` | ปีลิขสิทธิ์อัตโนมัติ — `useSyncExternalStore` (server snapshot = `COPYRIGHT_YEAR`, client = ปีจริง Asia/Bangkok) กัน static prerender error ของ Next 16 Cache Components | ✅ |

**B) ข้อมูล/ชนิด (single source of truth)**

- `src/lib/site-content.ts`
  - `footerLinks` ชี้ route จริง: About → `/#statistics` · Support → `/support` · Privacy → `/privacy` · Terms → `/terms`
  - เพิ่ม `COPYRIGHT_HOLDER` (`Sonya'z Grace Divaparadise`), `RECORDS_LABEL` (`Divaparadises Records`), `FOOTER_DESCRIPTION`, `FOOTER_CREDIT`
  - เพิ่ม `platformFooterRules` + `platformFooterDefault` (ตาราง config ของ footer ระดับแพลตฟอร์ม)
- `src/types/site.ts` — เพิ่ม `FooterTone`, `FooterVariant`, `PlatformFooterRule`

**C) จุดติดตั้ง (mount ครั้งเดียว)**

```tsx
// src/app/layout.tsx
<body className="flex min-h-full flex-col …">
  <MotionProvider>
    <div className="flex min-h-dvh flex-1 flex-col">
      {children}
      <PlatformFooter />   {/* / → full · /auth/** → compact+iri · /dashboard/** → compact + เยื้อง sidebar */}
    </div>
  </MotionProvider>
</body>
```

**D) ไฟล์ที่แก้ (ถอด footer รายหน้าออก + เปลี่ยน `min-h-dvh` → `flex-1` ให้ footer อยู่ท้ายพอดี)**

| ไฟล์ | สิ่งที่แก้ |
|---|---|
| `src/app/page.tsx` | ลบ `<Footer />` ออกจากหน้า · wrapper เป็น `flex flex-1 flex-col` |
| `src/components/layout/legal-page.tsx` | ครอบด้วย `flex flex-1 flex-col` · ตัดลิงก์ Terms/Privacy ที่ซ้ำกับ footer |
| `src/components/auth/auth-shell.tsx` | **ลบ prop `footer`** · โครงเป็น `flex flex-1 flex-col` (footer มาจาก layout) |
| `src/app/auth/{login,error,forgot-password,update-password,register/success}/page.tsx` | ลบ `footer="© DIVAPARADISES …"` ที่ hardcode |
| `src/app/auth/register/page.tsx` | ลบ `© 2026 Divaparadises.com` ที่ hardcode |
| `src/components/dashboard/DashboardLayout.tsx` | ถอด footer ในเลย์เอาต์ · `flex-1` ทั้ง outer/inner |
| `src/components/dashboard/SectionPlaceholder.tsx`, `src/app/dashboard/page.tsx`, `src/app/profile/page.tsx` | fallback ใช้ `flex flex-1` (กัน footer ถูกดันตกจอ) |
| `src/app/notes/page.tsx`, `src/app/protected/page.tsx` | ใช้ wrapper `flex flex-1 flex-col` |
| `README.md` | เพิ่มหัวข้อ 0 (สัญลักษณ์สถานะ/กติกาการบันทึก) · ปรับผังโครงสร้าง · ตาราง Stack/Assets มีสถานะ · หัวข้อ 6.0–6.2 · บันทึกนี้ · Growth Log |

**E) ไฟล์ที่ลบ (ภายในรอบเดียวกัน)**

- `src/components/layout/site-footer.tsx` — ถูกสร้างเป็น footer เล็กแยก แล้วรวมเข้าแม่แบบ `footer.tsx` (ไม่มีไฟล์นี้เหลืออยู่แล้ว)

**F) ผลทดสอบ (รันจริง 2026-12-03)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npx tsc --noEmit` (ชั่วคราว exclude `.next/types` ที่ค้างจาก route ที่ถูกลบ) | ✅ `TSC_EXIT=0` |
| 2 | `npx eslint src` (ทั้งโปรเจกต์) | ✅ `ESLINT_EXIT=0` |
| 3 | `tsx` ทดสอบ rule resolver 12 path | ✅ `/`→full · `/terms`→compact/default · `/auth/*`→compact/iri · `/dashboard*`,`/profile`→compact + `md:pl-20 lg:pl-64` |
| 4 | dev server เรนเดอร์ 10 หน้า (`/`, `/terms`, `/privacy`, `/support`, `/auth/{register,login,forgot-password,register/success}`, `/notes`, `/protected`) | ✅ 200 ทุกหน้า · **`<footer>` = 1 ทุกหน้า** (ไม่ซ้ำ) · variant/tone ตรงตาม rule · `Divaparadises Records` 1 · `All Rights Reserved.` 1 · ปี 2 จุด |
| 5 | dashboard 6 route (`/dashboard`, `/profile`, `/dashboard/{wallet,music,settings,novels}`) | ✅ compile ผ่าน → `307` (redirect ตอนไม่ล็อกอิน) ไม่มี 500 |
| 6 | ตรวจ HTML จริง | ✅ auth: `border-iri-line/70 bg-iri-void` · legal: `border-white/5 bg-ink-soft/60` · ปีเป็น `<span>2026</span>` |
| 7 | ตรรกะปีอัตโนมัติ (node) | ✅ วันนี้ → `2026` · วันที่ปี 2027 → `2027` |
| 8 | `npm run build` | ❌ ติดข้อความเดิม (ไม่เกี่ยวกับงานนี้): `Conflicting route and page at /auth/login` — งาน auth refactor ที่ยังไม่ commit |

**G) หมายเหตุ / สิ่งที่ยังค้าง**

- `npm run verify` ยังไม่ผ่านเพราะ `build` ติด conflict ข้างต้น (`lint` / `tsc` ผ่าน 0 ทั้งคู่)
- การทดสอบหน้า dashboard/profile ต้อง park ไฟล์ `src/app/auth/login/route.ts` ชั่วคราว (เพราะ conflict ทำให้แอปเตรียมตัวไม่ผ่าน) — คืนไฟล์ทุกครั้งหลังทดสอบ (`RESTORED=True`) และไม่มีไฟล์ `.checkbak` ค้าง
- ข้อความลิขสิทธิ์/ลิงก์ทั้งหมดแก้ที่ `src/lib/site-content.ts` ที่เดียว
- เพิ่มหน้าใหม่ไม่ต้องประกาศ `<Footer />` เอง — ได้ compact/default อัตโนมัติ หรือเพิ่ม rule บรรทัดเดียวใน `platformFooterRules`

### 2026-12-02 — รวมระบบ Auth เป็น Supabase ชุดเดียว + ธีม Iridescent · ✅ ทดสอบผ่าน

**ไฟล์ใหม่**

- `lib/supabase/client.ts` / `server.ts` (`@supabase/ssr`) / `redirect.ts` (`safeNextPath` กัน `//`, `/\`)
- `components/auth/{auth-shell,login-form,forgot-password-form,update-password-form,sign-up-success-content}.tsx`
- `tailwind.css` — token `--color-iri-*` + `@keyframes iri-sheen`

**หน้าที่ยกเครื่อง**

- `/auth/login` (Email/Password · OAuth · Magic Link · Forgot), `/auth/sign-up-success` (อีเมล + Resend), `/auth/forgot-password`, `/auth/update-password` (บังคับ session), `/auth/error`, `/auth/callback` + `/auth/confirm` (ตรวจ `next` และ encode error)

**ไฟล์ที่แก้**

- `proxy.ts` — guard `/dashboard`, `/profile` → `/auth/login?from=…` และ `/auth/update-password` → `/auth/forgot-password`
- `app/login/route.ts` — 307 → `/auth/login` · `app/auth/sign-up/page.tsx` — 307 → `/register`
- `app/page.tsx` — ลบ `AuthSection` · `lib/site-content.ts` — Login → `/auth/login`, Register/Join → `/register`
- `scripts/check-supabase.ts` — ใช้ `@supabase/supabase-js` แทน `@supabase/server`

**ลบ**

- `lib/{client,server,safe-next-path}.ts`, `lib/supabase/{index,server}.ts` (เดิม)
- `components/auth/{supabase-login-form,supabase-sign-up-form,ResendVerificationForm,success-content}.tsx`, `components/{forgot-password-form,update-password-form}.tsx`, `components/sections/auth-section.tsx`
- dependency `@supabase/server`

**ผลทดสอบ (รันจริง)**

```text
npm run verify → exit 0 (db:validate · lint · build · tsc)
/login → 307 /auth/login        /dashboard, /profile → 307 /auth/login?from=…
/auth/{login,sign-up-success,forgot-password,error} → 200
/auth/update-password → 307 /auth/forgot-password (ไม่มี session)
/auth/callback (ไม่มี code) → 307 /auth/error?error=…
/register → 200   /register/success → 200   /notes → 200
npm run supabase:check → buckets(0) · auth health 200
```

### 2026-12-02 — Register Phase 3 (AUTH 3.0) · ✅ ทดสอบผ่าน

**ไฟล์ใหม่**

- `src/app/register/success/page.tsx` — หน้า success (server component, อ่าน `?email=`)
- `src/components/auth/success-content.tsx` — เนื้อหา success + ปุ่ม Resend Verification Email
- `src/components/auth/avatar-preview.tsx` — `getAvatarInitials()` + `AvatarPreview`
- `src/hooks/useUsernameCheck.ts` — real-time username check (debounce 500ms)

**ไฟล์ที่แก้**

- `src/components/auth/register-form.tsx` — avatar preview, username availability, metadata เพิ่ม `country_name` / `avatar_initials`, success → `/register/success`, เพิ่ม "Already have an account? Sign In"
- `src/components/auth/country-select.tsx` — เพิ่มช่องค้นหาประเทศ + export `COUNTRIES` / `getCountryLabel()`

**ฐานข้อมูล Supabase**

| รายการ | รายละเอียด |
|---|---|
| ตาราง | `public.profiles` (`id`, `username`, `account_name`, `avatar_initials`, `phone_number`, `gender`, `country`, `country_name`, `created_at`) |
| Trigger | `on_auth_user_created` → `handle_new_user()` สร้าง profile อัตโนมัติเมื่อมี auth user ใหม่ (อ่านจาก `raw_user_meta_data`) |
| RPC | `check_username_available(p_username text)` → boolean (grant ให้ `anon`) — **ไม่เปิดให้ anon อ่านตาราง profiles** |
| RLS | อ่านได้สาธารณะ · แก้ได้เฉพาะแถวของตัวเอง |

**ผลทดสอบ (รันจริง)**

```text
npm run verify (db:validate · lint · build · tsc) → exit 0

RPC check_username_available('creator123') → 200 true
GET /register        → 200  avatar=True  signIn=True  usernameField=True
GET /register/success?email=sonya@example.com → 200
  heading=True  email=True  resend=True  goLogin=True
```

> เหลือ config ใน Supabase Dashboard: Email Templates (sign-up / recovery), Site URL, Redirect URL `<origin>/auth/callback`

### 2026-12-02 — Country Selector พร้อมธงประเทศ (SVG) · ✅ ทดสอบผ่าน

**ไฟล์ใหม่**

- `src/components/auth/country-select.tsx` — dropdown แบบ listbox พร้อม **ธง SVG** 15 ประเทศ + Other (ใช้ `Globe` icon)
  - ควบคุมด้วยคีย์บอร์ด: Tab / Enter / Space / Arrow / Home / End / Escape
  - ปิดเมื่อคลิกด้านนอก หรือ Tab ออกจากคอมพอเนนต์
  - เลือกแล้วมีติ๊กถูกกำกับ (`Check`) และโฟกัสกลับไปที่ปุ่ม

**ไฟล์ที่แก้**

- `src/components/auth/register-form.tsx` — แทน `<select>` เดิมด้วย `CountrySelect` (ลบ `COUNTRY_OPTIONS`, เพิ่ม `setCountry`)
- `apps/divaparadises-web/package.json` — เพิ่ม `country-flag-icons@1.6.20` (pin exact)
- `apps/divaparadises-web/package-lock.json` — regenerate เพื่อให้ตรงกับ `package.json` (เดิมขาด dependency ตั้งแต่ติดตั้ง shadcn → `npm ci` ใน CI จะล้มเหลว)

**ผลทดสอบ (รันจริง)**

```text
npm run verify (db:validate · lint · build · tsc) → exit 0

GET /register → 200
  id="reg-country"                    True
  aria-haspopup="listbox"             True
  aria-expanded="false"               True
  aria-controls="reg-country-listbox" True
  ธง SVG อยู่ในปุ่ม                   True
  ข้อความ "Thailand"                  True

HOME / → #register hasCountry=True
app lockfile in sync → missing=[]  mismatch=[]
```

> เหตุที่ใช้ SVG ไม่ใช่ emoji: Windows ไม่รองรับธงประเทศแบบ emoji (จะแสดงเป็นรหัส 2 ตัว) — SVG แสดงผลเหมือนกันทุกแพลตฟอร์ม

### 2026-12-02 — Register Page ใหม่ (Supabase Auth, Register only) · ✅ ทดสอบผ่าน

**ไฟล์ใหม่ / เขียนใหม่**

- `src/app/register/page.tsx` — หน้า Register เต็มรูปแบบ (ไม่มี Login form) · Desktop max-width 600px · Mobile full width
- `src/components/auth/register-form.tsx` — เขียนใหม่ทั้งหมด: 8 ฟิลด์ + 2 checkbox + validation + password toggle + success/error state
- `src/components/auth/oauth-buttons.tsx` — เขียนใหม่: OAuth ผ่าน Supabase (Google / Facebook / X) + loading state ต่อ provider

**ไฟล์ที่แก้**

- `src/components/sections/auth-section.tsx` — `#register` ใช้ `RegisterForm` ตัวใหม่ (แทน `SupabaseSignUpForm`)

**Supabase integration**

- `supabase.auth.signUp({ email, password, options: { emailRedirectTo: <origin>/auth/callback, data: { account_name, username, phone_number, gender, country } } })`
- OAuth: `supabase.auth.signInWithOAuth({ provider, options: { redirectTo: <origin>/auth/callback } })`
- ใช้ `getSupabase()` จาก `@/lib/supabase` (browser client เดิม)

**Validation ที่ implement**

| ฟิลด์ | กฎ |
|---|---|
| Account Name | required · 3–100 |
| Username | required · 3–30 · `/^[a-zA-Z0-9._]+$/` |
| Email | required · `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` |
| Phone | optional · `/^\+?[0-9][0-9\s\-().]{5,19}$/` |
| Password | required · `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/` |
| Confirm | required · ต้องตรงกับ Password |
| Terms + Privacy | required ทั้งสอง |

**ผลทดสอบ (รันจริง)**

```text
npm run verify (db:validate · lint · build · tsc) → exit 0  (/register = Static ○)

GET /register → 200
  Create your account      True
  Continue with Google     True
  Continue with Facebook   True
  Continue with X          True
  Create Account           True
  ไม่มีฟอร์ม Login         True (ไม่พบ "Welcome back")
  ครบ 8 ฟิลด์ (reg-accountName … reg-confirmPassword)  True ทุกตัว

HOME / → #register=True  hasForm=True
```

> เหลือเพียง config ใน Supabase Dashboard: Site URL, Redirect URL `<origin>/auth/callback`, Email Templates (sign-up / recovery) และ OAuth provider client id/secret

### 2026-12-02 — สร้างตาราง `notes` ใน Supabase + หน้า `/notes` (Next.js) · ✅ ทดสอบผ่าน

> ตามคู่มือ Supabase "Create a Supabase database table" — ปรับให้ใช้ helper ที่มีอยู่ (`src/lib/supabase/server.ts`) แทน `utils/supabase/server`

**ฐานข้อมูล (project `otexdelnzlfzaqvjnbkt`)**

| รายการ | ค่า |
|---|---|
| ตาราง | `public.notes` (`id bigint primary key generated always as identity`, `title text not null`) |
| ข้อมูล | 3 แถว (Today I created a Supabase project. / I added some data and queried it from Next.js. / It was awesome!) |
| RLS | เปิดใช้งาน + policy `public can read notes` (for select to anon, using true) |
| Grant | `select` ให้ `anon`, `authenticated` |

**ไฟล์ใหม่**

- `src/app/notes/page.tsx` — server component ใช้ `getSupabaseServerClient()` ดึงทั้งหมดจาก `notes` แล้ว render เป็น `<pre>` JSON (`export const instant = false` เพราะอ่านข้อมูล runtime ภายใต้ cacheComponents)

**ผลทดสอบ (รันจริง)**

```text
anon REST  /rest/v1/notes?select=id,title  → 200  (3 แถว)
npm run verify (db:validate · lint · build · tsc) → exit 0   (หน้า /notes เป็น Dynamic ƒ)
GET /notes → 200
  <pre> แสดง notes ทั้ง 3 แถว (id 1–3)
```

> หมายเหตุ: ใช้ `pg` ผ่านสคริปต์ชั่วคราวเพื่อรัน DDL (ลบไฟล์สคริปต์หลังรันแล้ว) — Supabase REST ไม่รองรับ DDL

### 2026-12-02 — แก้ `/auth/login` ให้รันได้ + `#login`/`#register` ใช้ Supabase ทั้งคู่ · ✅ ทดสอบผ่าน

**ปัญหาที่พบใน `src/app/auth/login/page.tsx` (ไฟล์เดิมเสีย)**

| ปัญหา | รายละเอียด |
|---|---|
| ไม่มี default export | มีแค่ `export function LoginForm()` → หน้า Next.js ไม่ถูกต้อง |
| ไฟล์ถูกตัดกลาง JSX | จบที่บรรทัด 92 (`<h1 className="text-3xl font-bold text-`) → syntax error |
| import module ที่ไม่มีอยู่ | `import { supabase } from "@/lib/supabase"` — มีแค่ `lib/supabase/server.ts` |
| ไม่มี redirect หลังล็อกอิน | `signInWithPassword` สำเร็จแต่ไม่พาไปหน้าไหน |
| OAuth callback หาย | redirect ไป `/auth/callback` ที่ไม่มีอยู่ |

**ไฟล์ใหม่**

- `src/lib/supabase/index.ts` — browser client แบบ lazy singleton (`getSupabase()`) อ่าน `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `src/components/auth/supabase-login-form.tsx` — ฟอร์ม login Supabase (คงดีไซน์เดิม: OAuth 3 ปุ่ม + show/hide password) + redirect ไปหน้า `?next=` / `?from=` หรือ `/dashboard`
- `src/components/auth/supabase-sign-up-form.tsx` — ฟอร์ม sign-up Supabase (email / password / repeat) → `/auth/sign-up-success`
- `src/app/auth/callback/route.ts` — แลก OAuth `code` เป็น session (`exchangeCodeForSession`)

**ไฟล์ที่แก้**

- `src/app/auth/login/page.tsx` — เขียนใหม่เป็น page ที่ default-export + ใช้ `SupabaseLoginForm`
- `src/app/auth/sign-up/page.tsx` — ใช้ `SupabaseSignUpForm`
- `src/components/sections/auth-section.tsx` — `#login` / `#register` ใช้ Supabase ทั้งคู่ (เป็น server component ไม่ต้องมี hooks)

**ผลทดสอบ (รันจริง)**

```text
npm run verify (db:validate · lint · build · tsc)  → exit 0

HOME          → 200   #login=True  #register=True  WelcomeBack=True  CreateAccount=True
/auth/login   → 200
/auth/sign-up → 200
/auth/callback → 307 → /auth/error?error=OAuth%20callback%20failed
/login        → 307 → /#login
/register     → 307 → /#register
Supabase /auth/v1/token (บัญชีผิด) → 400 invalid_credentials  (ยืนยันว่า client + env ใช้งานได้)
```

> หมายเหตุ: `src/components/login-form.tsx` (shadcn) และ `src/components/auth/login-form.tsx` (HMAC เดิม) ไม่ถูกใช้แล้ว แต่ยังไม่ลบเพื่อให้ย้อนกลับได้

### 2026-12-02 — ย้าย auth UI เดิมลงหน้าแรก (`#login` / `#register`) · ✅ ทดสอบผ่าน

> เดิม navbar/hero ลิงก์ไปที่ `#login` `#register` แต่หน้าแรกไม่มี element เหล่านั้น → กดแล้วไม่มีอะไรเกิดขึ้น

**ไฟล์ใหม่**

- `src/components/sections/auth-section.tsx` — section `#auth` ที่มีแผงย่อย 2 แผง: `#login` (ใช้ `LoginPanel` — OAuth + Continue with Email) และ `#register` (ใช้ `RegisterForm`) ทั้งคู่ใช้ auth เดิม (HMAC cookie + Prisma)
- `src/app/login/route.ts` — เปลี่ยน `/login` เป็น route handler คืน **HTTP 307** ไปยัง `/#login` พร้อมส่ง `registered` / `from` / `email` ต่อ

**ไฟล์ที่แก้**

- `src/app/page.tsx` — เพิ่ม `<AuthSection />` หลัง `<Statistics />`
- `src/app/register/page.tsx` — เปลี่ยนเป็น 307 ไปยัง `/#register` (ลบ `AuthShell`/`RegisterForm` ออกจากหน้านี้)
- `src/lib/site-content.ts` — `authLinks` → `/#login` `/#register` · hero `Join Now` → `/#register`
- `src/components/auth/login-panel.tsx` — ลิงก์ "สมัครสมาชิก" → `/#register`
- `src/components/auth/register-form.tsx` — ลิงก์ "เข้าสู่ระบบ" → `/#login`
- ลบ `src/app/login/page.tsx` (ถูกแทนด้วย `route.ts`)

**หมายเหตุการติดตั้ง**

- อ่าน query (`from` / `registered` / `email`) ฝั่ง client ด้วย `useSyncExternalStore` (SSR-safe) เพื่อไม่ให้หน้าแรกกลายเป็น dynamic page
- `AuthSection` เป็น client component แต่ `page.tsx` ยัง prerender เป็น static (`○ /`) ตามเดิม

**ผลทดสอบ (รันจริง)**

```text
npm run verify (db:validate · lint · build · tsc)  → exit 0

HOME            → 200   #login=True  #register=True
/login          → 307 → http://localhost:3146/#login
/login?registered=1&email=demo@divaparadises.local
                → 307 → /?registered=1&email=demo@divaparadises.local#login
/register       → 307 → /#register
/dashboard      → 307 → /login?from=%2Fdashboard
/profile        → 307 → /login?from=%2Fprofile
POST /api/auth/login (demo@divaparadises.local) → 200 + Set-Cookie
```

### 2026-12-02 — เพิ่ม Supabase Password-based Authentication (ควบคู่กับ auth เดิม) · ✅ ทดสอบผ่าน

> คู่มือ: https://supabase.com/library/docs/nextjs/password-based-auth.md · ติดตั้งผ่าน shadcn CLI ตามที่ guide แนะนำ

**การติดตั้ง**

| ขั้น | คำสั่ง | ผล |
|---|---|---|
| 1 | `npx shadcn@latest init -y -b base -p nova --no-monorepo --css-variables` | `components.json` + `src/lib/utils.ts` + deps (`@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`, `shadcn`, `tw-animate-css`) |
| 2 | `npx shadcn@latest add @supabase/password-based-auth-nextjs -y` | 22 ไฟล์ + deps `@supabase/ssr`, `@supabase/supabase-js` |

**ไฟล์ใหม่**

- หน้า: `src/app/auth/{login,sign-up,sign-up-success,forgot-password,update-password,error}/page.tsx` · `src/app/auth/confirm/route.ts` · `src/app/protected/page.tsx`
- คอมโพเนนต์: `src/components/{login-form,sign-up-form,forgot-password-form,update-password-form,logout-button}.tsx` · `src/components/ui/{button,card,input,label}.tsx`
- ไลบรารี: `src/lib/{client,server,middleware,safe-next-path,utils}.ts`

**การปรับให้เข้ากับโปรเจกต์**

- แก้ import `@/lib/supabase/server` → `@/lib/server` ใน `app/auth/confirm/route.ts` และ `app/protected/page.tsx` (CLI สร้าง `src/lib/server.ts` แต่หน้า import ชี้ไปที่ `lib/supabase/server`)
- ลบ `src/middleware.ts` (Next 16 ใช้ `proxy.ts`) แล้วรวม `updateSession` ไว้ใน `src/proxy.ts` **เฉพาะ** `/auth/*` และ `/protected` — ระบบ auth เดิม (`/dashboard/*`, `/profile/*`) ไม่ถูกแตะ
- เปลี่ยน redirect จาก `/protected` → `/dashboard` ใน `login-form.tsx` และ `update-password-form.tsx`
- เพิ่ม `export const instant = false` ใน `app/auth/error/page.tsx` และ `app/protected/page.tsx` (Next 16 `cacheComponents` บล็อก prerender เมื่ออ่าน `searchParams`/`cookies`)
- env: เติม `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` ใน `apps/divaparadises-web/.env` และเพิ่มชื่อ env ลง `turbo.json`, `.github/workflows/ci.yml`, `apps/divaparadises-web/vercel.json`
- **คง `src/lib/supabase/server.ts` เดิม** (`@supabase/server` — `getSupabaseAdmin` / `getSupabaseServerClient`) ไว้ตามเดิม ไม่ให้ CLI ทับ

**ผลทดสอบ (รันจริง)**

```text
npm run verify (db:validate · lint · build · tsc)  → exit 0  (30 routes)
runtime prod :3141
  /                         → 200
  /auth/login               → 200
  /auth/sign-up             → 200
  /auth/forgot-password     → 200
  /auth/update-password     → 200
  /auth/sign-up-success     → 200
  /auth/error               → 200
  /protected                → 307 → /auth/login
  /dashboard                → 307 → /login?from=%2Fdashboard   (auth เดิมยังอยู่)
  /login                    → 200                          (หน้า login เดิมไม่กระทบ)
npm run supabase:check      → OK
Supabase Auth /auth/v1/health → 200 (GoTrue v2.199.0)
```

**สิ่งที่ผู้ใช้ต้องตั้งต่อใน Supabase Dashboard**

1. URL Configuration → Site URL และ Redirect URL `http://localhost:3000/auth/forgot-password`
2. Email Templates → เทมเพลต sign-up (`type=email`) และ reset password (`type=recovery`) ตามตัวอย่างใน guide

### 2026-12-02 — ตั้งค่า Supabase MCP (`.vscode/mcp.json`) · ✅ ตั้งค่าเสร็จ

> คู่มือ: `docs/mcp-setup.md`

| รายการ | ค่า |
|---|---|
| ไฟล์ | `.vscode/mcp.json` (workspace-level) |
| server | `supabase` · type `http` |
| url | `https://mcp.supabase.com/mcp?project_ref=otexdelnzlfzaqvjnbkt&features=docs,account,database,debugging,development,functions,branching,feedback,notebooks,storage` |
| ทดสอบ endpoint | `401 + www-authenticate: Bearer resource_metadata=…` → ต้อง OAuth (ปกติ) |
| วิธีเปิด | VS Code → `MCP: List Servers` → supabase → Start → Authenticate |
| Agent Skills (`npx skills add supabase/agent-skills`) | ✅ ติดตั้งแล้ว — `.agents/skills/{supabase, supabase-postgres-best-practices}` + `skills-lock.json` |

---

### 2026-12-02 — ดีไซน์ใหม่ Login/Register แบบ Split-Screen (แนว Leonardo.AI) · ✅ ทดสอบ 12/12 + 30/30

> คู่มือ: `docs/auth-testing.md` หัวข้อ 11 · ภาพหน้าจอ: `docs/screenshots/`

**ดีไซน์**
- Desktop: แผง auth ~420px (ซ้าย) + **hero panel** (ขวา) ใช้วิดีโอ `Star.mp4` + gradient + headline "ประตูสู่จักรวาลของนักสร้างสรรค์" + chips (Fantasy/Music/Novel/Creator/AI Universe)
- Mobile: hero ย่อเป็นแบนเนอร์ภาพด้านบน แล้วตามด้วยแผง auth เต็มความกว้าง (ไม่มี horizontal scroll)
- Login: OAuth 3 ปุ่ม (Google/Facebook/X — **disabled + "เร็ว ๆ นี้"**) → divider → **Continue with Email** ค่อยเผยฟอร์มอีเมล
- Register: 8 ฟิลด์ (Account Name · Username · Email · Phone · Gender · Country · Password · Confirm) + หน้า success แสดงลิงก์ยืนยันอีเมล

**ไฟล์ใหม่** `components/auth/{auth-shell,oauth-buttons,auth-field,login-panel}.tsx` · `components/auth/{login-form,register-form}.tsx` (เปลี่ยนชื่อเป็น kebab-case) · `components/layout/legal-page.tsx` · `app/{terms,privacy,support}/page.tsx`
**Schema** migration #9 `20261202044005_add_profile_identity_fields` → `profiles.username` (UNIQUE) · `phone_number` · `gender`
**API** `POST /api/auth/register` รับ/ตรวจ `username` `phoneNumber` `gender` `country` (username ซ้ำ → 409)

**ผลทดสอบ**

```text
ปู๊ปเปอร์ (Edge headless กดฟอร์มจริง) : PASS 12/12 (desktop + mobile, console errors 0)
auth-smoke.ps1 (HTTP)                : PASS 30/30
npm run lint / tsc --noEmit / build  : 0 / 0 / Compiled successfully
```

> ⚠️ OAuth ยังไม่ทำงานจริง (ต้องการ client id/secret ของแต่ละ provider) — Terms/Privacy/Support เป็นฉบับร่าง

---



> คู่มือ: `docs/mcp-setup.md` หัวข้อ 6

| ขั้น | ผล |
|---|---|
| Package | `@supabase/server@1.10.0` + `@supabase/supabase-js@2.120.0` (pin exact) · deps: `jose@6.2.19`, `@supabase/middleware@1.0.0` |
| Peer ที่ติดตั้งเพิ่ม | **ไม่มี** (hono/elysia/h3/@nestjs/pg เป็น optional ทั้งหมด) |
| Env | `SUPABASE_URL` · `SUPABASE_PUBLISHABLE_KEY` · `SUPABASE_SECRET_KEY` · `SUPABASE_JWKS_URL` — มีครบใน `apps/divaparadises-web/.env` (ตรงกับ `.env.local`) |
| Helper | `src/lib/supabase/server.ts` → `getSupabaseAdmin()` (secret key) · `getSupabaseServerClient()` (publishable key) · `isSupabaseConfigured()` |
| สคริปต์ | `npm run supabase:check` → **storage.listBuckets: OK** · `auth/v1/health: 200` |
| Diagnostics | `/api/auth/diagnostics` เพิ่มส่วน `supabase { configured, adminClientReady, url, hasJwksUrl }` |
| Skill | `npx skills add supabase/server` → `.agents/skills/supabase-server` (รวม **3 skills**) |
| ตรวจ build | `lint 0` · `tsc 0` · `build Compiled successfully` |

> ⚠️ ยัง **ไม่เปลี่ยน auth flow** ของเว็บ (ยังใช้ HMAC cookie + Prisma/local PostgreSQL) — helper นี้เป็นทางเชื่อมไว้ใช้ Supabase Storage/Auth ในอนาคต

---



| รายการ | ค่า |
|---|---|
| คำสั่ง | `npx skills add supabase/agent-skills --skill '*' --agent cline --copy -y` |
| Skills | `supabase` (v0.1.2) · `supabase-postgres-best-practices` (v1.1.1) |
| ตำแหน่ง | `.agents/skills/…` (root) + `skills-lock.json` (pin commit `c9be0e9`) |
| ผลต่อแอป | ไม่กระทบ — `lint 0` · `build Compiled successfully` |
| คำสั่งดูแล | `npx skills list` · `npx skills update` · `npx skills remove supabase` |


---



> บันทึกไว้ใน `docs/auth-testing.md` หัวข้อ 10

**อาการที่ผู้ใช้เจอ:** "Login และ Register ไม่ทำงาน"

**สาเหตุจริง (พบจากการใช้ Edge headless กดฟอร์มจริง ไม่ใช่ curl):**

```text
console.error: Failed to load resource: 429 (Too Many Requests)
FAIL: สมัครสมาชิกสำเร็จ
```

1. 🔴 **REGISTER rate limit นับทุกความพยายาม** — `incrementRateLimit()` ถูกเรียกก่อน validation/ตรวจอีเมลซ้ำ
   ⇒ สมัครซ้ำ 3 ครั้ง (ได้ 409) หรือกรอกผิด 3 ครั้ง → **ถูกบล็อก 15 นาที** ทั้งที่ยังไม่เคยสร้างบัญชี
   ⇒ ในเบราว์เซอร์จริง identifier มาจาก fingerprint (ไม่มี header IP) → bucket รวมกันต่อเบราว์เซอร์
   **แก้:** ย้าย `incrementRateLimit("REGISTER")` ไปหลังสร้างบัญชีสำเร็จ (นับเฉพาะ 3 บัญชีจริง / 15 นาที)
   และ `RESEND_VERIFICATION` นับเฉพาะเมื่อออก token ใหม่

2. 🟠 **`unstable value Date.now()` error ในคอนโซล** (หน้า dashboard/profile/login)
   มาจาก `new Date()` ใน server component ภายใต้ `cacheComponents`
   **แก้:** `src/components/ui/client-date.tsx` (client, `useSyncExternalStore`) + `DashboardHeader` ไม่รับ `date` แล้ว

3. 🟡 UI แจ้ง rate limit ของ **register** ไม่มี → เพิ่มกล่องแนะนำ `npm run db:reset-rate-limits` (เหมือน login)

**ผลทดสอบ (Edge headless + puppeteer-core, กดฟอร์มจริง)**

```text
dev  (:3000)  PASS 12/12
prod (:3139)  PASS 12/12  (console errors = 0)
auth-smoke.ps1 (HTTP 30 เคส)  PASS 30/30 ทั้ง dev และ prod
npm run lint / tsc --noEmit / npm run build → 0 / 0 / Compiled successfully
```

---



> คู่มือทดสอบ: `docs/auth-testing.md` · สคริปต์: `apps/divaparadises-web/scripts/auth-smoke.ps1`

**สาเหตุที่ "login สำเร็จแต่เด้งกลับ /login" / "สมัครแล้วต่อไม่ติด"**

| # | ปัญหา | หลักฐาน | วิธีแก้ |
|---|---|---|---|
| 1 | cookie ตั้ง `Secure` ทุกครั้งที่ `NODE_ENV=production` → browser ทิ้ง cookie เมื่อเปิดผ่าน http (LAN IP / Safari) | `sessionCookieOptions`, `logout`, `proxy.ts` ใช้เงื่อนไขเดียวกัน | `src/lib/auth/cookie.ts` **(ใหม่)** ตัดสินจาก `x-forwarded-proto` → protocol ของคำขอ → override `COOKIE_SECURE` |
| 2 | rate limit ใช้ identifier `"unknown"` เมื่อไม่มี header IP → **ทุกคนใช้ bucket เดียว** (พิมพ์ผิด 5 ครั้ง = บล็อกทั้งระบบ 15 นาที) | `getClientIdentifier()` | เพิ่ม `cf-connecting-ip` + fallback fingerprint (`user-agent+accept-language`) · เพิ่ม `retryAfterSeconds` / header `Retry-After` / ข้อความไทย |
| 3 | หลังสมัครไม่มีทางไปต่อชัดเจน + `?registered=1` เป็น dead code | `RegisterForm`, `login/page.tsx` | หน้า success มีปุ่ม **เปิดลิงก์ยืนยันอีเมล** + ปุ่ม **ไปหน้า login** (`?registered=1&email=…` → เติมอีเมลอัตโนมัติ) |
| 4 | UI ตัดสิน "ยังไม่ยืนยันอีเมล" ด้วย regex `/verify/i` (เปราะ) | `LoginForm` | API คืน `code: "EMAIL_NOT_VERIFIED"` / `"RATE_LIMITED"` → UI ใช้ `code` + ลิงก์ขอยืนยันที่พาอีเมลไปด้วย |

**เพิ่มเครื่องมือ**
- `src/app/api/auth/diagnostics/route.ts` — JSON สุขภาพระบบ (env/cookie/db/rate-limit) · dev เปิดเสมอ · prod ต้องมี `AUTH_DIAGNOSTICS_TOKEN`
- `scripts/auth-smoke.ps1` — E2E **30 เคส** (login/register/cookie/rate limit/logout/verify)
- `scripts/reset-rate-limits.ts` + `npm run db:reset-rate-limits`
- `docs/auth-testing.md` — วิธีทดสอบ + ตาราง cookie ต่อสภาพแวดล้อม + SQL เก็บกวาด

**ผลทดสอบ**

```text
auth-smoke (prod build :3137)  → PASS 30/30
auth-smoke (dev        :3000)  → PASS 30/30
cookie: http              → ไม่มี Secure (ใช้ได้ทุก browser)
cookie: x-forwarded-proto → มี Secure
npm run lint / tsc --noEmit / npm run build → 0 / 0 / Compiled successfully
```

---



> รายละเอียดเต็ม: `docs/supabase-audit.md` หัวข้อ 11

**ปัญหา:** schema ที่ restore จากโปรเจกต์เก่า **ชนกับ Prisma ของแอป**
- ตาราง `profiles` มีทั้ง 2 ที่ แต่คนละคอลัมน์ (เก่า: 15 คอลัมน์ มี `username/role/coins` · แอป: 8 คอลัมน์ มี `member_id/country`) → `prisma migrate deploy` จะ fail
- role model 11 ระดับ (`role_definitions`) vs 3 (`roles`) ของแอป
- RLS 76 policies อ้าง `auth.uid()` (Supabase Auth) แต่แอปใช้ session cookie HMAC เอง → policy ไม่มีผล
- อีก 22 ตาราง (novels/writer/coins) แอปไม่ได้ใช้

**แก้:** `DROP SCHEMA public CASCADE` → `CREATE SCHEMA public` + คืน grants/default privileges

| ตรวจหลังล้าง | ผล |
|---|---|
| tables / views / policies / functions / triggers | **0 / 0 / 0 / 0 / 0** |
| REST relations | **0** |
| default privileges (anon/authenticated/service_role) | ✅ ครบ (ทดสอบสร้างตารางใหม่ → `anon` อ่านได้) |
| auth / storage | 200 / 200 (buckets ว่าง, users 0) |

**ย้าย dump ของโปรเจกต์เก่าไป** `docs/archive/supabase-old-project-20261202/` พร้อม `README.md` เตือน ⛔ ห้าม restore ลงโปรเจกต์ใหม่

---



> รายละเอียดเต็ม: `docs/supabase-audit.md` หัวข้อ 10

| ขั้น | ผล |
|---|---|
| Backup ก่อนลบ | `docs/archive/supabase-old-project-20261202/supabase-schema-*.sql` (80.2 KB) · `docs/archive/supabase-old-project-20261202/supabase-data-*.sql` (7.7 KB) · `docs/archive/supabase-old-project-20261202/supabase-backup-*.json` · `docs/archive/supabase-old-project-20261202/supabase-openapi-*.json` |
| ลบโปรเจกต์เก่า | `vrkewciytitnqvthzbkg` (divaparadise's Project · **ap-northeast-2**) → ลบถาวรแล้ว |
| สร้างใหม่ | **`otexdelnzlfzaqvjnbkt`** · name `divaparadises` · region **`ap-southeast-1`** · PG 17.12 · `ACTIVE_HEALTHY` |
| Restore | schema dump → **0 error** · ได้ **23 ตาราง · 76 RLS policies · 24 functions · 11 triggers · 56 indexes · RLS 23/23** · `role_definitions` 11 แถว |
| ทดสอบ | `psql` direct **OK** · auth/rest/storage = **200/200/200** · REST เห็น 24 relations + 21 RPC |
| ไฟล์ที่แก้ | `.env.local` (12 คีย์ → โปรเจกต์ใหม่, สำรอง `.env.local.bak-20261202-030043`) · `apps/divaparadises-web/.env` (+`SUPABASE_PROJECT_REF`) · `database/supabase-credentials.txt` (ใหม่, ACL user-only) |

**หมายเหตุ**
- โปรเจกต์ `hermes-core` (`egutwnqfxtydnlbzmtal`, INACTIVE) ใน org เดียวกัน **ไม่ได้แตะ**
- แอปเว็บยังใช้ **local PostgreSQL + Prisma** (ไม่ได้สลับ `DATABASE_URL`) — พร้อมสลับเมื่อต้องการ
- Storage buckets เดิม 2 ตัว (`novel-covers`, `novel-assets`) ยังไม่ recreate

---

### 2026-12-01 — ตรวจ Supabase ครั้งที่ 2 (ยืนยันด้วย API จริง) · ✅ ตรวจเสร็จ

> รายละเอียดเต็ม: `docs/supabase-audit.md` หัวข้อ 9

**ผลสรุป**

| หัวข้อ | ผล |
|---|---|
| Auth / REST / JWKS / Storage API | ✅ 200 ทั้งหมด (GoTrue · PostgREST 14.5 · ES256) |
| Schema จริงบน Supabase | ✅ **24 ตาราง + 21 RPC** (`novels`, `chapters`, `writer_*`, `coin_transactions`, `purchases`, `role_definitions` …) — รอบแรกสรุปผิดว่า "ไม่มีตาราง" เพราะค้นด้วยชื่อ `roles` (ของจริงคือ `role_definitions`) |
| ข้อมูล | `profiles`=1 (`divaparadise`, role=owner, coins=100, DIVA-000001) · `role_definitions`=11 (owner 100 → guest 0) · ตารางอื่น 0 |
| Auth users | 1 (`div***@gmail.com`, email, confirmed) |
| Storage buckets | `novel-covers` (public) · `novel-assets` (private) — **ว่างทั้งคู่** |
| Edge Functions | ไม่มี |
| DB จากเครื่องนี้ | ❌ direct = IPv6 only · pooler = `tenant/user postgres.<ref> not found` |
| การเชื่อมกับเว็บ | ❌ ยังไม่เชื่อม — `src/` = 0 refs, ไม่มี `@supabase/*`, `.env` ของแอปมีแค่ `DATABASE_URL`/`AUTH_SECRET`/`AUTH_EXPOSE_VERIFICATION_URL` |

**ความเสี่ยงสำคัญ**

1. 🔴 มี 2 backend ขนานกัน — local Prisma (7 ตาราง, role 3 ระดับ) vs Supabase (24 ตาราง, role 11 ระดับ) → ต้องเลือก single source of truth ก่อน Phase ถัดไป
2. 🟠 anon key อ่าน `public.profiles` ได้ทุกคอลัมน์ (รวม `coins`, `socials`) → ควรจำกัด RLS ถ้าไม่ใช่ข้อมูลสาธารณะ
3. 🔴 `service_role`/`SUPABASE_SECRET_KEY`/DB password/Vercel token อยู่ใน `.env.local` ไฟล์เดียว → เก็บฝั่ง server เท่านั้น

---



**1) แก้ login/register ที่ใช้งานไม่ได้บน production build**

| อาการ | สาเหตุ | วิธีแก้ |
|---|---|---|
| สมัครสมาชิกสำเร็จ แต่ **login ไม่ได้** (403 `Please verify your email first.`) | `register`/`resend-verification` คืน `verificationUrl` เฉพาะ `NODE_ENV !== production` แต่ Phase 3.3 ยังไม่มี email provider → รัน `npm run start` แล้วไม่มีทางยืนยันอีเมล | เพิ่ม env `AUTH_EXPOSE_VERIFICATION_URL` + helper `shouldExposeVerificationUrl()` — คืนลิงก์เมื่อ dev หรือ flag=true และ `console.info` ลิงก์ฝั่ง server เสมอ |
| หน้า login ไม่มีทางไปขอยืนยันอีเมลใหม่ | ไม่มี UI | `LoginForm` ตรวจข้อความ error ที่มีคำว่า `verify` → แสดงลิงก์ไป `/verify-email` |

ไฟล์: `src/lib/auth/verification.ts` · `src/app/api/auth/register/route.ts` · `src/app/api/auth/resend-verification/route.ts` · `src/components/auth/LoginForm.tsx` · `src/app/verify-email/page.tsx` · `.env` / `.env.example`

```powershell
# local/dev (ห้ามเปิดบน production จริงเมื่อต่อ email provider แล้ว)
AUTH_EXPOSE_VERIFICATION_URL=true
```

**2) Security fix — `/profile` ไม่ได้ถูกป้องกันโดย proxy**

`src/proxy.ts` matcher มีแค่ `/dashboard/:path*` → `/profile` ตอบ 200 (รอ redirect ฝั่ง client)
→ เพิ่ม `"/profile/:path*"` (ตอนนี้ตอบ **307 → `/login?from=%2Fprofile`**)

**3) เติมส่วนที่ขาด**

| รายการ | รายละเอียด |
|---|---|
| `Profile.createdAt/updatedAt` | เพิ่มใน `schema.prisma` + migration `20261201185554_add_profile_timestamps` (backfill ด้วย `CURRENT_TIMESTAMP` แล้ว `DROP DEFAULT` ของ `updated_at` ให้ตรง schema) · แสดงแถว **Profile Updated** ใน ProfileCard · `GET/PATCH /api/profile` คืน `createdAt`/`updatedAt` |
| หน้า `/dashboard/wallet` · `/dashboard/novels` · `/dashboard/music` · `/dashboard/settings` | เดิม 404 → สร้าง `SectionPlaceholder` (server component) + 4 หน้า static ("Coming soon" + roadmap + CTA) |
| `/dashboard/profile` | proxy redirect → `/profile` (307) |

**4) ผลทดสอบ (production build)**

```text
register (prod)      → 200 + verificationUrl
login ก่อนยืนยัน     → 403 "Please verify your email first."
ยืนยัน → login       → 200 + Set-Cookie
/dashboard           → 200 (แสดงชื่อผู้ใช้)
/dashboard/{wallet,novels,music,settings} → 200 "Coming soon"
/dashboard/profile   → 307 → /profile
/dashboard/nope      → 404
/profile (ไม่มี session) → 307 → /login?from=%2Fprofile
PATCH /api/profile   → 200 (ชื่อใหม่ขึ้นบน dashboard ทันที)
npm run lint / npx tsc --noEmit / npm run build → 0 / OK / Compiled successfully
```

> หมายเหตุ: migrations ทั้งหมด **8 ตัว** (เพิ่ม `20261201185554_add_profile_timestamps` เป็นตัวที่ 8)
> `created_at` ของแถวเดิม backfill ด้วย `CURRENT_TIMESTAMP` ซึ่งขึ้นกับ timezone ของ session
> → ปรับค่าให้ตรงกับ `members.created_at` (ค่า UTC ที่ Prisma เขียน) ด้วย
> ```sql
> UPDATE profiles p SET created_at = m.created_at FROM members m WHERE m.id = p.member_id;
> ```

---

> บันทึกทุกครั้งที่เปลี่ยนเวอร์ชัน **หลังทดสอบผ่าน** (lint + `tsc --noEmit` + build + runtime)

### 2026-12-01 — สร้าง model `Role` + migration + seed (ADMIN/MODERATOR/MEMBER) · ✅ ทดสอบผ่าน

**Model (ตารางเดียวตามสเปก)**

```prisma
model Role {
  id          String   @id @default(uuid()) @db.Uuid
  name        String   @unique
  description String?
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")

  @@map("roles")
}
```

**Migration:** `prisma/migrations/20261201152827_add_role_model/migration.sql`

```sql
CREATE TABLE "roles" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "roles_name_key" ON "roles"("name");
```

**Seed:** `prisma/seed.ts` (รันด้วย `tsx` ผ่าน `migrations.seed` ใน `prisma7.config.ts`) — upsert ตาม `name` (idempotent)

| name | description |
|---|---|
| `ADMIN` | ผู้ดูแลระบบ — สิทธิ์เต็มทุกส่วน |
| `MODERATOR` | ผู้ดูแลเนื้อหา — ตรวจสอบ/จัดการคอนเทนต์ |
| `MEMBER` | สมาชิกทั่วไป — อ่าน/ฟัง/คอมเมนต์ |

**ผลทดสอบ (รันจริง)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npx prisma validate` | ✅ schema valid |
| 2 | `npx prisma migrate dev --name add_role_model` | ✅ applied `20261201152827_add_role_model` |
| 3 | `npx prisma db seed` (ครั้งแรก) | ⚠️ ล้มเหลว `prisma.role` undefined — client ยังไม่ generate ใหม่ |
| 4 | `npx prisma generate` → `db seed` อีกครั้ง | ✅ สร้าง 3 roles สำเร็จ |
| 5 | รัน seed ซ้ำ (idempotency) | ✅ UUID เดิมทั้ง 3 แถว, total = 3 (ไม่มีข้อมูลซ้ำ) |
| 6 | ตรวจตารางใน `public` | ✅ `_prisma_migrations`, `roles` → **มีตาราง domain เดียว** |
| 7 | `\d roles` | ✅ uuid PK + `roles_name_key` UNIQUE + `created_at` default `CURRENT_TIMESTAMP` |
| 8 | `npm run lint` / `npx tsc --noEmit` / `npm run build` | ✅ 0 / OK / Compiled successfully |

**บทเรียน:** หลังแก้ `schema.prisma` ต้องรัน `prisma generate` ให้ client มี model ใหม่ก่อนใช้ `prisma db seed` (ครั้งแรกที่ seed ล้มเหลวเพราะ generated client ยังไม่มี model — โฟลเดอร์ `models/` ว่าง)

### 2026-12-01 — ติดตั้ง Prisma 7.10.1 + เชื่อมต่อ `divaparadises_db` · ✅ ทดสอบผ่าน

**Dependencies (pin exact)**

| Package | Version | Type |
|---|---|---|
| `prisma` | 7.10.1 | dev (CLI) |
| `@prisma/client` | 7.10.1 | prod |
| `@prisma/adapter-pg` | 7.10.1 | prod (driver adapter — จำเป็นใน Prisma 7) |
| `pg` | 8.23.1 | prod |
| `dotenv` | 18.0.10 | dev (ให้ `prisma7.config.ts` โหลด `.env`) |

> เลือก **7.10.1** เพราะ `prisma@latest` ตอนนี้ชี้ไป `8.0.0-rc.36` (RC)

**ไฟล์ที่สร้าง/แก้**

| ไฟล์ | รายละเอียด |
|---|---|
| `prisma/schema.prisma` | generator `prisma-client` (output `../src/generated/prisma`) + datasource `postgresql` — **ไม่มี model** |
| `prisma7.config.ts` | `import "dotenv/config"` + `schema`/`migrations`/`datasource.url` (Prisma 7 ไม่ auto-load `.env`) |
| `.env` (app) | `DATABASE_URL` ชี้ `divaparadises_db` (ACL จำกัด + gitignored) |
| `src/lib/prisma.ts` | Prisma Client singleton + `PrismaPg` adapter (server-only) |
| `package.json` | เพิ่ม scripts `db:validate/generate/status/migrate/push/studio` + pin versions |
| `.gitignore` (app) | เพิ่ม `/src/generated` |
| `eslint.config.mjs` | ignore `src/generated/**` |

**การตรวจสอบ (รันจริง)**

| # | คำสั่ง | ผล |
|---|---|---|
| 1 | `npm run db:validate` | ✅ `The schema at prisma\schema.prisma is valid 🚀` |
| 2 | `npm run db:generate` | ✅ `Generated Prisma Client (7.10.1) to .\src\generated\prisma in 23ms` |
| 3 | `npm run db:status` | ✅ `Datasource "db": PostgreSQL database "divaparadises_db", schema "public" at "localhost:5432"` (exit 1 = ยังไม่มี migration) |
| 4 | `prisma db execute --stdin` | ✅ `Script executed successfully.` |
| 5 | Prisma Client + adapter ผ่าน Next runtime (route ชั่วคราว) | ✅ 200 → `{ db: "divaparadises_db", user: "divaparadises_admin", port: 5432, version: "PostgreSQL 18.4 …" }` |
| 6 | `npm run lint` / `npx tsc --noEmit` / `npm run build` | ✅ 0 / OK / Compiled successfully |

**หมายเหตุ**

- `prisma init` สร้าง agent-skills (`.agents/`, `.claude/`, `.windsurf/`, `skills-lock.json`, ~322 KB) — **ลบทิ้งแล้ว**
- `export const dynamic` ใช้ไม่ได้กับ `cacheComponents: true` ของ Next 16 (route ทดสอบจึงไม่ใส่)
- โฟลเดอร์ route ที่ขึ้นต้นด้วย `_` เป็น private folder ของ App Router → ใช้ `db-check` แทน `_db-check`
- ไม่ได้สร้าง model / migration / `prisma/migrations/` ตามสเปก

### 2026-12-01 — ตรวจสอบ (audit) Supabase · ✅ ตรวจเสร็จ

รายงานฉบับเต็ม: [`docs/supabase-audit.md`](docs/supabase-audit.md)

- **พบ hosted project** ใน `.env.local` (region `ap-southeast-1`) — API ใช้งานได้จริง: `auth/v1/health` = 200 (`GoTrue v2.199.0`), `auth/v1/settings` = 200, REST probe = 404 (auth ผ่าน/ไม่มีตาราง), JWKS = 200 (ES256)
- **ยังไม่ integrate**: ไม่มี `@supabase/supabase-js` / `@supabase/ssr`, ไม่มีโค้ดอ้างถึง supabase (0 ไฟล์ใน `src/`), ไม่มี `supabase/` (config/migrations), ไม่มี CLI
- **DB ต่อไม่ได้จากเครื่องนี้**: direct (`db.<ref>.supabase.co:5432`) resolve ได้แค่ IPv6; pooler `aws-0/aws-1-ap-southeast-1` → `tenant not found` (ต้องคัดลอกจาก Dashboard)
- **ความเสี่ยง**: `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `pw`, Vercel `Token` อยู่ใน `.env.local` ไฟล์เดียว + มี key ซ้ำ (Supabase ปน Vercel)
- ไม่ได้แก้ `.env.local`, ไม่ได้ติดตั้ง SDK/CLI, ไม่ได้สร้าง schema (ตามที่ขอแค่ตรวจ+รายงาน)

### 2026-12-01 — ติดตั้ง PostgreSQL 18.4 (portable) + `divaparadises_db` / `divaparadises_admin` · ✅ ทดสอบผ่าน

**สภาพเครื่องก่อนติดตั้ง:** ไม่มี PostgreSQL, ไม่มี service, port 5432 ว่าง, **ไม่มีสิทธิ์ Administrator**, `winget` ใช้งานไม่ได้ (`0.0.0.0`)
→ เลือกติดตั้งแบบ **portable binaries (zip)** ซึ่งไม่ต้อง admin และกำหนด data path ได้ตรงตามสเปก

**ขั้นตอนที่ทำ**

1. ดาวน์โหลด `postgresql-18.4-1-windows-x64-binaries.zip` (321.8 MB) → แตกไฟล์ → `E:\Divaparadises\database\PostgreSQL\pgsql`
2. `initdb` สร้าง cluster ที่ `…\PostgreSQL\data` (superuser `postgres`, UTF8, locale C, `--auth-host=scram-sha-256`, TZ Asia/Bangkok)
3. ปรับ `postgresql.conf`: `listen_addresses='localhost'`, `port=5432`, `logging_collector=on`, `log_directory` = absolute path ของ `…\logs`
4. `pg_ctl start` → server รันที่ `localhost:5432`
5. สร้าง role `divaparadises_admin` (LOGIN + CREATEDB, **ไม่ใช่ superuser**) และ database `divaparadises_db` (owner, UTF8, template0)
6. สร้างสคริปต์ `start/stop/status/psql.cmd` + `database/postgres-credentials.txt` (ACL จำกัดเฉพาะ user ปัจจุบัน; `.gitignore` เดิม ignore `database/*` อยู่แล้ว)

**รหัสผ่าน:** สุ่มด้วย `RandomNumberGenerator` 32 ตัวอักษร (charset 64 ตัว ≈ 192 บิต) แยกชุดระหว่าง `postgres` และ `divaparadises_admin` — ไม่พิมพ์ลง log ใด ๆ

**ปัญหาที่เจอและแก้**

- `log_directory = '..\logs'` → PostgreSQL ตีความ `\l` เป็น escape ทำให้เกิดโฟลเดอร์ชื่อ `..logs` ใน data dir → เปลี่ยนเป็น absolute path แบบ forward slash แล้ว `reload` + ลบโฟลเดอร์ขยะ
- สร้างไฟล์ `.cmd` ด้วย PowerShell here-string ล้มเหลว (เครื่องหมาย `"` ในสคริปต์ตัดสตริง) → เขียนไฟล์ด้วย editor แทน

**ผลทดสอบ (รันจริง)**

| # | คำสั่ง / การทดสอบ | ผล |
|---|---|---|
| 1 | `psql --version` | ✅ PostgreSQL 18.4 |
| 2 | `pg_ctl status` | ✅ server is running (PID) |
| 3 | `Test-NetConnection localhost -Port 5432` | ✅ listening |
| 4 | `SELECT version();` | ✅ PostgreSQL 18.4 on x86_64-windows, 64-bit |
| 5 | รายชื่อ database | ✅ `divaparadises_db`, `postgres` |
| 6 | `pg_roles` ของ `divaparadises_admin` | ✅ rolsuper=`f`, rolcreatedb=`t`, rolcanlogin=`t` |
| 7 | `SHOW password_encryption;` | ✅ `scram-sha-256` |
| 8 | login เป็น `divaparadises_admin` @ `divaparadises_db` | ✅ `current_user` / `current_database` ถูกต้อง |
| 9 | write test (CREATE / INSERT / SELECT / DROP) | ✅ ผ่านทั้งหมด |
| 10 | `stop-postgres.cmd` → `start-postgres.cmd` | ✅ ผ่านสคริปต์ + ข้อมูล persist |
| 11 | จำนวนตารางใน schema `public` | ✅ 0 (ยังไม่มี schema ตามสเปก) |

**ไม่ทำตามสเปก:** ❌ ไม่ติดตั้ง Prisma (ตรวจแล้วไม่มี `prisma` / `@prisma/client` ใน `package.json` และไม่มีโฟลเดอร์ `prisma/`)

### 2026-12-01 — ลบเมนู "Gifts" ออกจาก Navbar · ✅ ทดสอบผ่าน

- `src/lib/site-content.ts` — `navLinks` เหลือ 5 รายการ: **Home · Novels** (`#novel-shelf`) **· Music · Community · About**
- `src/components/layout/navbar.tsx` — คืน padding ลิงก์เป็น `px-4` (จาก `px-3` ที่ลดไว้ตอนมี 6 เมนู)
- section `#gifts` (`GiftShowcase`) **ยังอยู่ครบในหน้า** — แค่ไม่มีลิงก์ในเมนูแล้ว (เข้าถึงผ่าน CTA/การเลื่อนหน้าได้ตามปกติ)

**ผลทดสอบ:** `npm run lint` = 0 · `npx tsc --noEmit` = OK · `npm run build` = Compiled successfully · runtime `/` = 200 โดย nav แสดง `Home, Novels, Music, Community, About` (ไม่มี Gifts) และ `id="gifts"` ยังอยู่ใน HTML

### 2026-12-01 — ใช้ภาพจาก `public/` ตกแต่งหน้า Home (Novel Shelf · Cinematic Banner · Gift Showcase) · ✅ ทดสอบผ่าน

**ปรับชื่อไฟล์ใน `public/` ให้ URL สะอาด** (ตรวจ magic bytes แล้วว่าทุกไฟล์เป็น JPEG จริง)

| เดิม | ใหม่ |
|---|---|
| `novel-covers/ai-girl-01.jpg.jpg` … (12 ไฟล์) | `novel-covers/ai-girl-01.jpg` … |
| `gifts/crown-3d.png.jpg` … (6 ไฟล์) | `gifts/crown-3d.jpg` … |
| `gifts/Add golden coins and sparkles around the fire-breathing dragon gift.jpg` | `gifts/scene-01.jpg` |
| `gifts/Done — the dragon is now huge and breathing fire across the sky, with the whole temple burning behind him. Want to refine it further.jpg` | `gifts/scene-02.jpg` |
| `gifts/Make the drago.jpg` | `gifts/scene-03.jpg` |

**ไฟล์ใหม่**

| ไฟล์ | หน้าที่ |
|---|---|
| `src/components/ui/novel-cover-card.tsx` | การ์ดปกนิยาย — `next/image` (`fill` + `sizes`), hover zoom/glow, stagger reveal |
| `src/components/ui/gift-chip.tsx` | ปุ่มของขวัญภาพ 3D + hover lift/glow ตามสีของของขวัญ |
| `src/components/sections/novel-shelf.tsx` | ชั้นนิยาย 8 ปก (2 / 3 / 4 คอลัมน์) + heading reveal |
| `src/components/sections/cinematic-banner.tsx` | แบนเนอร์เต็มจอด้วย `scene-02.jpg` + `<Parallax distance={80}>` + gradient overlay + 2 CTA |
| `src/components/sections/gift-showcase.tsx` | 6 ของขวัญ + ภาพ `scene-01.jpg` (parallax) + ป้าย "Live gift stream" |

**ไฟล์ที่แก้**

- `src/types/site.ts` — เพิ่ม `NovelCard`, `GiftItem`, และ `FeaturedNovelData.cover`
- `src/lib/site-content.ts` — `novelShelf` (8 เล่ม), `giftItems` (6 แบบ), `cinematicBanner`, `giftFeatureImage`, `sectionCopy.novelShelf/gifts`, `navLinks` (เพิ่ม Gifts · เปลี่ยน Novel → Novels `#novel-shelf`)
- `src/components/sections/featured-novel.tsx` — ใช้ `next/image` แสดงปก `dragon-01.jpg` แทน gradient จำลอง (คง 3D tilt + parallax เดิม)
- `src/app/page.tsx` — ลำดับใหม่: Hero → Quick Access → **Novel Shelf** → Featured Novel → **Cinematic Banner** → Featured Music → **Gift Showcase** → Statistics
- `src/components/layout/navbar.tsx` — ลด padding ลิงก์เป็น `px-3` เพื่อรองรับ 6 เมนู
- `next.config.ts` — **เพิ่ม `images: { qualities: [72, 75, 90] }`**

**ผลทดสอบ (รันจริง 2026-12-01)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm run lint` | ✅ exit 0 |
| 2 | `npx tsc --noEmit` | ✅ TSC OK |
| 3 | `npm run build` | ✅ `Compiled successfully` ไม่มี warning |
| 4 | Runtime prod (`npm run start -p 3119`) | ✅ `/` = 200 (123,687 bytes) · **17 `<img>`** · มี `id="novel-shelf"`, `id="cinematic"`, `id="gifts"` |
| 5 | Dev Turbopack (`npm run dev -p 3120`) | ✅ `/` = 200 (137,158 bytes) · 17 `<img>` · ครบ 3 section ใหม่ |
| 6 | Image optimizer (`/_next/image`) | ✅ cover 384w = 41.8 KB · gift icon 128w = 3.3 KB · gift feature 640w = 81.3 KB · banner 1200w q72 = 266 KB · banner 1920w q72 = 322.7 KB (ทุก request = `200 image/jpeg`) |

**ปัญหาที่เจอและแก้**

- `/_next/image?...&q=72` ตอบ **400 Bad Request** → Next 16 บังคับให้ประกาศ `images.qualities` ก่อนใช้ quality ที่ไม่ใช่ 75 → เพิ่ม `qualities: [72, 75, 90]` ใน `next.config.ts` แล้วตอบ 200
- Next 16: prop `priority` ถูก **deprecate** ให้ใช้ `preload` — รอบนี้ไม่ใช้ทั้งคู่ เพราะภาพทั้งหมดอยู่ใต้ fold (ปล่อย lazy ตามค่า default)

**ยังไม่ได้ใช้ (พร้อมต่อยอด)**

- `video/gif/Star.mp4` (3 MB) — ควรใช้กับ `<video autoPlay muted loop playsInline preload="metadata">` + IntersectionObserver เพื่อเล่นเฉพาะตอนอยู่ในจอ
- `fonts/Kanit-SemiBold.ttf` / `Prompt-SemiBold.ttf` — ผูกด้วย `next/font/local` แล้วเพิ่ม `--font-display` ใน `@theme` ของ `tailwind.css`
- `fonts/helvetiker_*.typeface.json` — ใช้กับ Drei `<Text3D>` ใน Cosmic Background
- `gifts/scene-03.jpg` — ภาพสำรองสำหรับ CTA/OG image

### 2026-12-01 — Cinematic Hero ระยะที่ 2: GSAP ScrollTrigger scrub · ✅ ทดสอบผ่าน

**ไฟล์ที่แก้: `src/components/sections/hero-banner.tsx`**

**สิ่งที่เพิ่ม**

- `import ScrollTrigger from "gsap/ScrollTrigger"` + `gsap.registerPlugin(useGSAP, ScrollTrigger)`
- สร้างเฉพาะ desktop และผู้ใช้ไม่ได้ตั้ง reduced motion:
  ```js
  gsap.matchMedia().add(
    { isDesktop: "(min-width: 768px)", reduceMotion: "(prefers-reduced-motion: reduce)" },
    (context) => {
      if (!context.conditions?.isDesktop || context.conditions.reduceMotion) return;

      const scrub = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "+=140%",
          scrub: 0.8,
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      // … timelines ด้านล่าง
    },
  );
  ```

**ลำดับการ scrub (`ease: "none"` → ผูกกับ scroll โดยตรง)**

| target | ค่า | position |
|---|---|---|
| `[data-hero-badge]` | `yPercent: -140, opacity: 0` (`power1.in`) | 0 |
| `[data-hero-sub]` | `yPercent: -70, opacity: 0` | 0.05 |
| `[data-hero-highlights]` | `yPercent: -50, opacity: 0` | 0.1 |
| `[data-hero-cta]` | `yPercent: -40, opacity: 0` | 0.15 |
| `[data-hero-title]` | `scale: 1.14, yPercent: -16, opacity: 0.12` | 0 |
| `[data-hero-rings]` | `scale: 1.6, rotate: 35, opacity: 0.22` | 0 |
| `[data-hero-stars]` | `yPercent: 24, opacity: 0.28` | 0 |
| `[data-hero-aurora]` | `scale: 1.3, yPercent: -10` | 0 |
| `[data-hero-sheen]` | `opacity: 0.95` | 0 |
| `[data-hero-content]` | `yPercent: -6` | 0 |

- หลังฟอนต์โหลดเสร็จเรียก `ScrollTrigger.refresh()` ผ่าน `document.fonts.ready` เพื่อให้ตำแหน่ง pin ตรง

**เปลี่ยนสถาปัตยกรรม scroll ภายใน hero (สำคัญ)**

- **ลบ Framer `useScroll` + `contentOpacity / contentY / contentScale`** → ให้ GSAP scrub เป็นเจ้าของ scroll ทั้งหมด (กัน 2 ระบบแย่ง transform)
- เปลี่ยน `<Parallax mode="page">` 2 ตัวใน hero (star field / rings) → `<div data-hero-stars>` / `<div data-hero-rings>` ให้ GSAP scrub คุมแทน (**`Parallax` ยังใช้ใน section อื่นตามเดิม**)
- mouse parallax ยังเป็น Framer แต่แยกชั้น DOM: `[data-hero-rings]` (GSAP: scale/rotate) → `<motion.div>` (Framer: x/y) → วงโคจร ✅ ไม่เขียน transform ทับกัน
- content wrapper เปลี่ยนจาก `motion.div` → `<div data-hero-content>`

**ผลทดสอบ (รันจริง 2026-12-01)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm run lint` | ✅ exit 0 |
| 2 | `npx tsc --noEmit` | ✅ TSC OK |
| 3 | `npm run build` | ✅ `Compiled successfully` ไม่มี warning (ScrollTrigger import ปลอดภัยกับ SSR) |
| 4 | Runtime prod (`npm run start -p 3115`) | ✅ `/` = 200 (67,097 bytes) · พบ `data-hero-content/stars/rings/badge/sub/highlights/cta/title/sheen` ครบ 9 ตัว · `h1` ยังไม่มี `opacity:0` |
| 5 | Dev Turbopack (`npm run dev -p 3116`) | ✅ `/` = 200 (77,496 bytes) · rings + content ครบ |

**ข้อควรรู้ / ปุ่มปรับแต่ง**

- pin ทำงานเฉพาะ `min-width: 768px` — มือถือเลื่อนปกติ (เลี่ยง address bar jump + ภาระ GPU)
- `prefers-reduced-motion: reduce` → **ไม่สร้าง ScrollTrigger เลย** (ไม่มี pin ไม่มี scrub)
- ช่วง pin ยาวขึ้น: `end: "+=140%"` → `"+=200%"` · ความหนืด: `scrub: 0.8` (มาก = ตามช้าลง), `scrub: true` = ผูกตรง
- `scroll-behavior: smooth` ใน `globals.css` ไม่กระทบการ scrub (มีผลเฉพาะตอนกด anchor jump)
- ถ้าเพิ่ม section ใหม่ด้านบน hero ต้องเปลี่ยน `start: "top top"` ให้ตรง และเรียก `ScrollTrigger.refresh()` หลังเลย์เอาต์เปลี่ยน

### 2026-12-01 — 3D Cosmic Background (Three.js + R3F + Drei · lazy-load) · ✅ ทดสอบผ่าน

**ไฟล์ใหม่**

- `src/components/three/cosmic-background.tsx` — ฉาก 3D
  - `<Canvas dpr={[1, 1.5]} gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }} fallback={null}>`
  - `<Stars radius={60} depth={40} count={1400} factor={3} fade speed={0.6} />`
  - `<Sparkles count={40} scale={[10, 6, 4]} size={2} speed={0.25} opacity={0.6} color="#c9a4ff" />`
  - `<CosmicRelics>` — icosahedron (wireframe brand), torus (gold emissive), octahedron (pink) หมุนด้วย `useFrame` + ลอยด้วย `<Float>`
  - `frameloop={paused || reduceMotion ? "demand" : "always"}`
- `src/components/three/cosmic-background-lazy.tsx` — ตัวห่อ
  - `dynamic(() => import("@/components/three/cosmic-background"), { ssr: false, loading: () => null })` + `<Suspense>`
  - เลื่อน mount ด้วย `requestIdleCallback` (timeout 2500ms, fallback `setTimeout` 900ms) → ไม่แย่ง bandwidth กับ LCP
  - `IntersectionObserver` (rootMargin 200px) → `paused` เมื่อเลื่อนออกนอก viewport

**ไฟล์ที่แก้**

- `src/components/sections/hero-banner.tsx` — เพิ่ม layer ระหว่าง CSS star field กับวงโคจร:
  ```tsx
  <CosmicBackgroundLayer className="pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_32%,transparent_78%)]" />
  ```

**ผลด้าน performance (วัดจาก build output จริง)**

- chunk ของ three + drei = `1dm8ncody0ni8.js` **910 KB** และ **ไม่อยู่ใน initial HTML** (หน้าโหลด JS เริ่มต้น 9 ไฟล์ ไม่มี chunk นี้) → LCP ไม่ได้รับผลกระทบ
- SSR **ไม่มี** `<canvas>` (เพราะ `ssr: false`) แต่ wrapper + mask อยู่ใน HTML และ Tailwind generate `mask-image` (+ `-webkit-mask-image`) ให้แล้ว
- CSS รวม 57,802 bytes

**ผลทดสอบ (รันจริง 2026-12-01)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm run lint` | ✅ exit 0 |
| 2 | `npx tsc --noEmit` | ✅ TSC OK |
| 3 | `npm run build` | ✅ `Compiled successfully` ไม่มี warning |
| 4 | Runtime prod (`npm run start -p 3113`) | ✅ `/` = 200 (67,012 bytes) · initial JS 9 ไฟล์ · **ไม่มี** chunk 910 KB · SSR ไม่มี `<canvas>` · มี `mask-image` wrapper |
| 5 | Dev Turbopack (`npm run dev -p 3114`) | ✅ `/` = 200 (77,411 bytes) · H1 + wrapper 3D ครบ |
| 6 | ตรวจ chunk 3D | ✅ มี `WebGLRenderer` (three) อยู่ใน lazy chunk |

**Fallback / ข้อควรรู้**

- เครื่อง/เบราว์เซอร์ไม่รองรับ WebGL → `Canvas fallback={null}` → หน้าเว็บไม่พัง เหลือ CSS star field เดิม
- ผู้ใช้ตั้ง `prefers-reduced-motion` → `frameloop="demand"` (ฉากนิ่ง ไม่ animate)
- อย่าลบ `ssr: false` — `three` ไม่ควรถูก render ฝั่ง server และจะทำให้ bundle แรกใหญ่ขึ้นมาก
- ถ้าอยากให้ 3D ขึ้นทันทีโดยไม่รอ idle: เปลี่ยน `requestIdleCallback(...)` เป็น `setMounted(true)` ตรง ๆ (แลกกับ LCP ที่อาจช้าลง)

### 2026-12-01 — Cinematic Hero (Framer Motion timeline + GSAP) · ✅ ทดสอบผ่าน

**ไฟล์ที่แก้: `src/components/sections/hero-banner.tsx` → client component (`"use client"`)**

| ชั้น | เทคโนโลยี | รายละเอียด |
|---|---|---|
| Entrance timeline | **GSAP** `useGSAP` | halo `from { scale: 0.86, opacity: 0 }` (1.8s) + title `from { yPercent: 18, scale: 0.985 }` (1.4s) |
| Ambient | **GSAP** | aurora 3 ก้อน `xPercent/yPercent/scale/rotate` · `repeat: -1, yoyo: true`, 10s, stagger 0.9s |
| Lens sweep | **GSAP** | `fromTo("[data-hero-sheen]", { xPercent: -160, opacity: 0 } → { xPercent: 420, opacity: 1 })` 2.2s, `repeatDelay: 5.5s` |
| Content stagger | **Framer Motion** | `contentVariants` + `itemVariants` → `staggerChildren: 0.11`, `delayChildren: 0.45` (badge / subtitle / highlights / CTA) |
| Scroll-linked exit | **Framer Motion** | `useScroll({ target: heroRef, offset: ["start start","end start"] })` → opacity `1→0`, y `0→90`, scale `1→0.96` |
| Mouse parallax | **Framer Motion** | วงโคจรขยับตาม pointer ด้วย `useMotionValue` + `useSpring` (±22px / ±16px) |
| ของตกแต่งใหม่ | CSS + GSAP | aurora blobs 3 ก้อน (`data-hero-aurora`), lens sweep (`data-hero-sheen`) — `aria-hidden` + `pointer-events-none` |

**การตัดสินใจสำคัญ**

- **LCP-safe**: `h1` **ไม่** ถูกตั้ง `opacity: 0` หรือ `clip-path` — GSAP ขยับเฉพาะ transform จึงถูก paint ตั้งแต่เฟรมแรก (ยืนยันจาก SSR HTML: `<h1>DIVAPARADISES</h1>` ไม่มี `opacity:0`)
- ใช้ `gsap.utils.selector(heroRef)` scope selector ภายใน hero (ไม่พึ่ง selector string ลอย ๆ)
- เคารพ `prefers-reduced-motion` ทั้งสองฝั่ง: `gsap.matchMedia("(prefers-reduced-motion: no-preference)")` + `MotionConfig reducedMotion="user"` (Framer)
- ผูก GSAP กับ `data-hero-*` attribute แทน class ของ Tailwind (กันพังเมื่อ refactor สไตล์)

**ผลทดสอบ (รันจริง 2026-12-01)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm run lint` | ✅ exit 0 |
| 2 | `npx tsc --noEmit` | ✅ exit 0 |
| 3 | `npm run build` | ✅ `Compiled successfully` ไม่มี warning |
| 4 | Runtime prod (`npm run start -p 3111`) | ✅ `/` = 200 (66,549 bytes) · `<h1>DIVAPARADISES</h1>` มีอยู่และ **ไม่มี** `opacity:0` · พบ `data-hero-halo` 1, `data-hero-aurora` 3, `data-hero-sheen`, `data-hero-title` |
| 5 | Dev Turbopack (`npm run dev -p 3112`) | ✅ `/` = 200 (76,792 bytes) · H1 + aurora 3 ก้อนครบ (GSAP/`@gsap/react` resolve ผ่าน Turbopack) |

**ปุ่มปรับแต่ง**

- ความเร็ว entrance: `duration` ใน `tl.from(q("[data-hero-title]"), …)`
- ความแรงตอน scroll ออก: `contentY` `[0, 90]` / `contentScale` `[1, 0.96]` / `contentOpacity` `[0, 0.8]`
- ระยะ mouse parallax: `useTransform(pointerX, [-1, 1], [-22, 22])`
- จังหวะ ambient: `duration: 10` (aurora) · `repeatDelay: 5.5` (lens sweep)

### 2026-12-01 — Animated Cards + Parallax (Home Page) · ✅ ทดสอบผ่าน

**ไฟล์ใหม่ (components/motion)**

- `src/components/motion/reveal.tsx` — `<Reveal index delay offset>` fade + slide-up เมื่อเข้า viewport (`whileInView`, `once`) + export ค่า `EASE_OUT` ใช้ร่วมกัน
- `src/components/motion/parallax.tsx` — `<Parallax distance mode="self"|"page" range>` ใช้ `useScroll` + `useTransform` + `useSpring` (mode `page` สำหรับ hero/พื้นหลัง, `self` สำหรับการ์ด/ภาพใน section)
- `src/components/motion/motion-provider.tsx` — `<MotionConfig reducedMotion="user">` ครอบทั้งแอป

**ไฟล์ที่แก้**

| ไฟล์ | สิ่งที่ทำ |
|---|---|
| `src/components/ui/quick-access-card.tsx` | เป็น **client component**: 3D tilt ตาม pointer (`useMotionValue` + `useSpring`, ±8°) · spotlight ตาม cursor (`useMotionTemplate`) · hover lift · stagger reveal ตาม `index` · ย้าย `ICONS` map เข้ามาในไฟล์ |
| `src/components/sections/quick-access-grid.tsx` | ลบ `ICONS` map ที่ฝั่ง server, ส่ง `index`, ครอบ heading ด้วย `<Reveal>` |
| `src/components/ui/stat-card.tsx` | client: reveal (stagger 0.07s) + hover lift |
| `src/components/sections/statistics.tsx` | heading `<Reveal>` + พื้นหลัง radial-gradient เป็น `<Parallax distance={70}>` |
| `src/components/sections/hero-banner.tsx` | star field `<Parallax mode="page" distance={90}>` + วงโคจร `<Parallax mode="page" distance={-70}>` (สวนทาง = ดูมีมิติ) |
| `src/components/sections/featured-novel.tsx` | ปกนิยาย `<Parallax distance={44}>` + heading `<Reveal>` |
| `src/components/sections/featured-music.tsx` | ปกอัลบั้ม `<Parallax distance={38}>` + heading `<Reveal>` |
| `src/app/layout.tsx` | ครอบ `children` ด้วย `<MotionProvider>` |

**เทคนิคสำคัญ (กันบั๊กที่พบบ่อย)**

- **ไม่ branch markup ตาม `useReducedMotion()`** (จะทำให้ hydration mismatch เพราะ SSR ได้ `null`) → ใช้ `MotionConfig reducedMotion="user"` ปิด transform animation ให้ผู้ใช้ที่ตั้ง `prefers-reduced-motion` แทน
- MotionValue ที่อยู่ใน `style` **ไม่ถูก serialize ตอน SSR** จึงไม่เกิด attribute mismatch
- **ห้ามส่ง function/component เป็น prop จาก Server → Client Component** — เดิม `QuickAccessCard` รับ `icon` เป็น component จึงต้องย้าย `ICONS` map เข้าไปใน client component
- Hero `h1` / CTA ไม่ใส่ reveal (เป็น LCP element) — ทำ parallax เฉพาะ layer ตกแต่ง เพื่อไม่กระทบ LCP

**ผลทดสอบ (รันจริง 2026-12-01)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm run lint` | ✅ exit 0 |
| 2 | `npx tsc --noEmit` | ✅ exit 0 |
| 3 | `npm run build` | ✅ `Compiled successfully` ไม่มี warning |
| 4 | Runtime prod (`npm run start -p 3109`) | ✅ `/` = 200 (71,180 bytes) พบข้อความ "Enter the universe", "Stream original tracks", "Members", "The Last Diva", "Neon Dynasty" |
| 5 | Dev Turbopack (`npm run dev -p 3110`) | ✅ `/` = 200 (80,986 bytes) การ์ดแสดงครบ |
| 6 | CSS output | ✅ 55,207 bytes (utility ของ grid/card ครบ) |
| 7 | JS bundle รวม | ⚠️ ~739 KB (รวม framer-motion) — ยังไม่มี three/drei ในหน้านี้ (3D จะ lazy-load เมื่อทำ Cosmic Background) |

### 2026-12-01 — ติดตั้ง frontend stack สำหรับ Home Page (Framer Motion · Three.js · R3F · Drei · GSAP) · ✅ ทดสอบผ่าน

**ตรวจสอบก่อนติดตั้ง (มีอยู่แล้ว / ยังไม่มี)**

| Checklist | สถานะ |
|---|---|
| Next.js | ✅ มีแล้ว **16.4.6** (ใหม่กว่า 15 ใน checklist — ไม่ดาวน์เกรด) |
| React | ✅ มีแล้ว **19.3.0** |
| TypeScript | ✅ มีแล้ว (แก้เวอร์ชันให้ถูก — ดูข้อ "แก้ปัญหา" ด้านล่าง) |
| Tailwind CSS v4 | ✅ มีแล้ว **4.3.5** |
| ESLint | ✅ มีแล้ว `eslint-config-next` 16.4.6 |
| Framer Motion | ➕ ติดตั้งใหม่ **14.14.0** |
| Three.js | ➕ ติดตั้งใหม่ **0.187.0** (+ `@types/three` 0.187.0) |
| React Three Fiber | ➕ ติดตั้งใหม่ **9.8.2** |
| Drei | ➕ ติดตั้งใหม่ **10.7.9** |
| GSAP | ➕ ติดตั้งใหม่ **3.15.1** (+ `@gsap/react` 2.1.2) |

**คำสั่งที่ใช้**

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web
npm install framer-motion@14.14.0 three@0.187.0 @react-three/fiber@9.8.2 `
            @react-three/drei@10.7.9 gsap@3.15.1 @gsap/react@2.1.2
npm install -D @types/three@0.187.0
npm install -D typescript@6.0.3   # ดูเหตุผลด้านล่าง
```

**ตรวจ peer dependency ก่อนติดตั้ง (กัน React 19 ไม่ compatible)**

- `framer-motion@14` → `react ^18 || ^19` ✅
- `@react-three/fiber@9` → `react >=19 <19.4`, `three >=0.156` ✅ (React 19.3.0 อยู่ในช่วง)
- `@react-three/drei@10` → `react ^19`, `@react-three/fiber ^9`, `three >=0.159` ✅
- `@gsap/react@2.1.2` → `gsap ^3.12.5`, `react >=17` ✅

**แก้ปัญหา 4 จุดที่เจอระหว่างทาง**

1. **TypeScript ถูกดันเป็น 7.0.2 → ESLint พัง** (`typescript-eslint does not support TS 7.0`) → pin `typescript@6.0.3` (อยู่ในช่วง `<6.1` ที่ `typescript-eslint` รองรับ) และ pin exact กัน major jump ซ้ำ
2. **`package.json` ถูกเขียนเป็น UTF-8 **มี BOM** → Turbopack/`@tailwindcss/turbopack` อ่าน JSON ไม่ได้ (`Unexpected token '∩╗┐'`) → เขียนใหม่เป็น UTF-8 **no BOM** (`[System.IO.File]::WriteAllText(..., UTF8Encoding($false))`) และล้าง `.next` cache
3. **Next เตือน "inferred your workspace root"** เพราะมี `package-lock.json` ขนาด 92 ไบต์ (stub ไม่มี `package.json`) ที่ root repo → ย้ายไป `backups/package-lock.root.stub.json.bak` (ลอง `turbopack.root: __dirname` แล้วทำให้ build output ไปสร้างซ้อนที่ `apps/divaparadises-web/apps/divaparadises-web/.next` จึง revert)
4. **`tailwind.config.ts` ทำให้เกิด warning `MODULE_TYPELESS_PACKAGE_JSON`** (package ไม่ได้ตั้ง `"type": "module"`) → เปลี่ยนเป็น **`tailwind.config.mts`** (ESM ชัดเจน คง TS types) และแก้ `@config` ใน `src/app/tailwind.css`

**ผลทดสอบ (รันจริง 2026-12-01)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm ls framer-motion three @react-three/fiber @react-three/drei gsap @gsap/react @types/three` | ✅ ครบ 7 แพ็กเกจ เวอร์ชันตามตาราง |
| 2 | `npm run lint` | ✅ exit 0 |
| 3 | `npx tsc --noEmit` | ✅ exit 0 |
| 4 | `npm run build` | ✅ `Compiled successfully` **ไม่มี warning** (หลังแก้ข้อ 3–4), route `/` + `/_not-found` |
| 5 | **Smoke test ใช้งานจริงทุกไลบรารี** (หน้า `/probe` ชั่วคราว) | ✅ build ผ่าน + SSR HTML มี `<canvas` และข้อความ `framer-motion ok` / `gsap ok` (R3F `<Canvas>` + Drei `<Stars>`/`<OrbitControls>` + `useGSAP` ทำงาน) แล้วลบหน้า probe ทิ้ง |
| 6 | ตรวจ `@config` ยังทำงานหลังเปลี่ยนเป็น `.mts` | ✅ เปิด `theme.extend.colors.spotlight` + ใช้ `bg-spotlight` → CSS มี `.bg-spotlight` แล้ว revert |
| 7 | Runtime `npm run start -p 3107` | ✅ `/` = 200, CSS = 200 (54,923 bytes), `.bg-ink` ครบ |
| 8 | ขนาด bundle ตอนมี 3D (หน้า probe) | ⚠️ chunk ใหญ่สุด ~1,123 KB (three + drei) — ต้อง `dynamic(() => import(...), { ssr: false })` + `Suspense` เมื่อทำ 3D background จริง |

> ยังไม่ได้เขียน UI จริงของ Home Page (Cinematic Hero / Animated Cards / Parallax / 3D Cosmic Background) — รอบนี้ติดตั้ง + พิสูจน์ว่าเครื่องมือทั้งหมดทำงานร่วมกับ Next 16 + React 19 + Turbopack ได้

### 2026-12-01 — แยก Tailwind entry เป็น `src/app/tailwind.css` · ✅ ทดสอบผ่าน

**ไฟล์ที่เพิ่ม/แก้**

- ➕ `apps/divaparadises-web/src/app/tailwind.css` — Tailwind entry รวมทุกอย่างไว้ไฟล์เดียว:
  - `@import "tailwindcss";`
  - `@config "../../tailwind.config.ts";`
  - `@theme { --color-* ... --animate-* ... }` (สีแบรนด์ + animation)
  - `@theme inline { --font-sans / --font-mono }` (map ฟอนต์จาก `next/font`)
  - `@keyframes float | orbit | glow | equalize`
- ✏️ `apps/divaparadises-web/src/app/globals.css` — เหลือ `@import "./tailwind.css";` + base ของเอกสาร (`html`, `body`, `::selection`) รวม 21 บรรทัด
- `src/app/layout.tsx` — **ไม่ต้องแก้** (ยัง `import "./globals.css"`)

```css
/* src/app/globals.css */
@import "./tailwind.css";

html { color-scheme: dark; scroll-behavior: smooth; }
body { background-color: var(--color-ink); color: var(--color-paper); font-family: var(--font-sans); }
::selection { background-color: color-mix(in oklab, var(--color-brand) 45%, transparent); }
```

> ตั้งแต่เวอร์ชันนี้: แก้สี/อนิเมชันของแบรนด์ → `src/app/tailwind.css` (`@theme`) | แก้ plugin/theme.extend → `tailwind.config.ts` | แก้ base ของเอกสาร → `globals.css`

**ผลทดสอบ (รันจริง 2026-12-01)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm run lint` | ✅ exit 0 |
| 2 | `npx tsc --noEmit` | ✅ exit 0 |
| 3 | `npm run build` | ✅ Compiled successfully, route `/` + `/_not-found` |
| 4 | ตรวจว่า CSS **ไม่ถูก generate ซ้ำ** | ✅ CSS chunk เดียว `04zpb9fh8kemc.css` = 54,923 bytes (เท่ากับก่อนแยกไฟล์), `--color-brand:` 1 ครั้ง, `.bg-ink{` 1 ครั้ง, `@keyframes orbit` 1 ครั้ง |
| 5 | Runtime prod (`npm run start -p 3104`) | ✅ `/` = 200, CSS = 200 (54,923 bytes), มี `.bg-ink`, `animate-orbit`, `color-scheme:dark` |
| 6 | Dev Turbopack (`npm run dev -p 3105`) | ✅ `/` = 200, CSS = 200 (67,533 bytes), มี `.bg-ink`, `animate-orbit` |

### 2026-12-01 — เพิ่มไฟล์ `tailwind.config.ts` (Tailwind JS config เสริม) · ✅ ทดสอบผ่าน

**ไฟล์ที่เพิ่ม/แก้**

- ➕ `apps/divaparadises-web/tailwind.config.ts` — config แบบ TypeScript (`import type { Config } from "tailwindcss"`)
  - มีช่อง `theme.extend` (ตัวอย่าง: `colors`, `fontFamily`, `animation`, `container`) และ `plugins: []` (ตัวอย่าง: `@tailwindcss/typography`, `@tailwindcss/forms`)
  - ยังไม่เปิดใช้ค่าใด ๆ (ทุกอย่างคอมเมนต์ไว้) เพื่อไม่ให้ซ้ำกับ `@theme` ใน `globals.css`
- ✏️ `apps/divaparadises-web/src/app/globals.css` — เพิ่ม `@config "../../tailwind.config.ts";` (บรรทัดที่ 4) เพื่อโหลดไฟล์ config

```css
@import "tailwindcss";

/* JS config เสริม (Legacy config ของ Tailwind v4) */
@config "../../tailwind.config.ts";

@theme { /* สี/อนิเมชันของแบรนด์ — single source of truth */ }
```

**หลักการ (สำคัญสำหรับ Tailwind v4)**

- v4 เป็น **CSS-first**: token หลัก (สี `ink`/`surface`/`brand`/`accent`/`gold`, `--animate-*`, ฟอนต์) อยู่ใน `@theme` (ตอนนั้นอยู่ใน `globals.css` — ปัจจุบันย้ายไป `src/app/tailwind.css` แล้ว ดู entry ด้านบน) → ได้ทั้ง utility และ `--color-*` variable
- `tailwind.config.ts` เป็น **ชั้นเสริม** สำหรับ `theme.extend` + `plugins` เท่านั้น (โหลดด้วย `@config`, รองรับ `.ts` ผ่าน jiti)
- type `Config` ของ v4 มีแค่ `presets` / `theme` / `plugins` → **ห้ามใส่** `content`, `safelist`, `darkMode`, `prefix`, `corePlugins`, `separator` (v4 ตัดออก)
  - source scanning = auto-detect จาก cwd + `@source` / `@source not` / `@source inline()` ใน CSS
- สีที่ประกาศใน `theme.extend.colors` จะถูก **inline เป็นค่าสี** (ไม่สร้าง `--color-*`) จึงแนะนำประกาศสีใน `@theme` ถ้าต้องใช้ opacity modifier เต็มรูปแบบ

**ผลทดสอบ (รันจริง 2026-12-01)**

| # | ขั้นตอน | ผล |
|---|---|---|
| 1 | `npm run lint` | ✅ exit 0 |
| 2 | `npx tsc --noEmit` | ✅ exit 0 (ไฟล์ config ถูก type-check จาก `**/*.ts` ใน tsconfig) |
| 3 | `npm run build` | ✅ Compiled successfully, route `/` + `/_not-found` |
| 4 | ตรวจ CSS output | ✅ 54,923 bytes, ยังพบ `--color-brand`, `.bg-ink`, `.text-paper`, `animate-orbit`, `text-brand-soft`, `bg-surface` |
| 5 | ทดสอบว่า `@config` ถูกโหลดจริง | ✅ ใส่ `colors.spotlight` + หน้า `/probe` ที่ใช้ `bg-spotlight` → ได้ `.bg-spotlight{background-color:#e995e2}` (ยืนยันว่า `theme.extend` มีผล) แล้ว revert + ลบหน้า probe |
| 6 | Runtime `npm run start -p 3102` | ✅ `/` = 200, CSS = 200 (54,923 bytes), มี `.bg-ink` และ `animate-orbit` |
| 7 | Dev mode (Turbopack) `npm run dev -p 3103` | ✅ `/` = 200, CSS = 200 (67,533 bytes dev), มี `--color-brand`, `.bg-ink`, `animate-orbit` (ยืนยันว่า `@config` ทำงานทั้ง dev และ prod) |

### 2026-12-01 — Tailwind CSS `4.3.3` → `4.3.5` (patch upgrade) · ✅ ทดสอบผ่าน

อัปเกรดเฉพาะ patch line ของ Tailwind v4 (ไม่มีการเปลี่ยน API / ไม่ต้องแก้โค้ด component ใด ๆ)

| แพ็กเกจ | ก่อน | หลัง |
|---|---|---|
| `tailwindcss` | 4.3.3 | **4.3.5** (pin exact) |
| `@tailwindcss/turbopack` | 4.3.3 | **4.3.5** (pin exact) |
| `@tailwindcss/node`, `@tailwindcss/oxide` (transitive) | 4.3.3 | 4.3.5 (ตาม loader) |

**คำสั่งที่ใช้**

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web
npm install -D tailwindcss@4.3.5 @tailwindcss/turbopack@4.3.5
npm install   # sync package-lock.json
```

**ไฟล์ที่แก้**

- `apps/divaparadises-web/package.json` — pin `tailwindcss@4.3.5` + `@tailwindcss/turbopack@4.3.5` (devDependencies)
- `apps/divaparadises-web/package-lock.json` — อัปเดตจาก `npm install`
- `apps/divaparadises-web/next.config.ts` — **ลบ `as: "*.css"`** ออกจาก Turbopack rule (ดูเหตุผลด้านล่าง)

```ts
// apps/divaparadises-web/next.config.ts (หลังอัปเกรด)
turbopack: {
  rules: {
    "*.css": {
      loaders: ["@tailwindcss/turbopack"], // ไม่ต้องมี as: "*.css" แล้ว
    },
  },
},
```

**เหตุผลที่อัปเกรด (อ้างอิง release notes ทางการของ tailwindlabs/tailwindcss)**

- `4.3.4` (2026-11-02) — แก้ `@tailwindcss/turbopack` / `@tailwindcss/webpack` **ไม่ rebuild เมื่อ input CSS เปลี่ยน** (เดิม `next dev` + Turbopack เสิร์ฟ CSS ของ edit ก่อนหน้า) — [#20582](https://github.com/tailwindlabs/tailwindcss/pull/20582)
- `4.3.5` (2026-11-06) — **ลบ `as: '*.css'` ออกจากตัวอย่าง config ของ `@tailwindcss/turbopack` เพราะทำให้ CSS Modules พัง** — [#20660](https://github.com/tailwindlabs/tailwindcss/pull/20660)
- `4.3.5` — แก้ `color-mix(…)` ที่ไม่มี color interpolation method แล้ว crash/สร้าง fallback ผิดสี, canonicalization performance เมื่อมี functional variant จำนวนมาก, `@tailwindcss/oxide-wasm32-wasi` ค้าง/ไม่ detect ไฟล์ใหม่, type error เมื่อ `skipLibCheck: false`, และ parser CSS อีกหลายจุด

**ผลทดสอบ (รันจริงบนเครื่องนี้ 2026-12-01)**

| # | ขั้นตอน | คำสั่ง | ผล |
|---|---|---|---|
| 1 | แพ็กเกจตรงเวอร์ชัน | `npm ls tailwindcss @tailwindcss/turbopack` | ✅ 4.3.5 ทั้งคู่ |
| 2 | ESLint | `npm run lint` | ✅ exit 0 |
| 3 | TypeScript strict | `npx tsc --noEmit` | ✅ exit 0 |
| 4 | Production build | `npm run build` | ✅ `Compiled successfully`, route `/` + `/_not-found` |
| 5 | CSS ที่คอมไพล์ได้ | ตรวจ `.next/static/chunks/*.css` | ✅ 54,433 bytes, พบ `--color-brand`, `.bg-ink`, `.text-paper`, `animate-orbit`, `text-brand-soft`, `bg-surface` |
| 6 | Runtime (`npm run start`) | GET `/` และไฟล์ CSS | ✅ 200 / 200 (54,433 bytes) และ `.bg-ink` อยู่ใน CSS |
| 7 | CSS Modules (เทสต์ชั่วคราว) | สร้าง `src/app/probe/{page.tsx,probe.module.css}` → build → ลบ | ✅ ได้ `.FnoBcW_probeCard{color:#010203;padding:4px}` (hash ถูกต้อง) และ build ใหม่ไม่มี route ค้าง |

> หมายเหตุ: หลังอัปเกรดควร **restart `npm run dev`** (ปิด dev server เดิมที่พอร์ต 3000 แล้วเปิดใหม่) เพื่อให้ Turbopack โหลด loader เวอร์ชันใหม่

### Baseline — Tailwind CSS `4.3.3` (โครงสร้างเริ่มต้น)

- มาจาก `npx create-next-app@latest ... --tailwind` → `tailwindcss@4.3.3` + `@tailwindcss/turbopack@4.3.3`
### 2026-12-08 || Novel system จัดกลุ่มเดียวกัน + Next.js 16 covers + TtsPlayer fix || 🧪

| ส่วน | รายละเอียด |
|---|---|
| **สิ่งที่ผู้ใช้ขอ** | เปลี่ยนข้อความระบบ Novel ให้เข้ากับโปรเจกต์ Next.js 16 · เก็บโจทย์ทั้งหมดพร้อมป้าย ✅/🧪/⏳ รายข้อ · แก้รูปปก `<img>` → `next/image` ให้ตรง `images.qualities` |
| **สิ่งที่ตรวจก่อนเขียน** | อ่าน `src/app/novels/**`, `src/lib/novels/queries.ts`, `src/lib/content/validate/schema.ts` (zod ใช้จริง), `owner-novels/*`, `src/app/admin/page.tsx`, `src/proxy.ts`, `next.config.ts`, `package.json`, `docs/NOVELS_READER_N1_9G_APPLY_RECORD.md` → ตาราง `novels/chapters/bookshelf/reading_progress` มีจริงแต่ `novels=0, chapters=0`; Owner Studio ใช้ mock; ไม่มี route Comic/Movies/Shop/Community; `flow-sdk` ไม่มีใน `package.json` |
| **กลุ่มใน README** | A) หน้าแรก/โปรไฟล์/Admin/โซเชียล · B) Reader `/novels`, `/novels/[slug]`, `/novels/[slug]/[chapterSlug]` · C) Studio Writer/Comic/Movies/Shop · D) Tech Stack จาก package.json · E) กติกา Next.js 16 (`proxy.ts`, `cacheComponents`, `params` Promise, ห้าม `Date.now()` render, `next/image`, `useSyncExternalStore`) |
| **โค้ดที่แก้** | `novels/page.tsx` + `novels/[slug]/page.tsx`: `<img>`→`next/image` (`fill`/`sizes`/`priority`) · `next.config.ts`: เพิ่ม `remotePatterns` (URL จาก `NEXT_PUBLIC_SUPABASE_URL`, path `/storage/v1/object/public/**`) · `TtsPlayer.tsx`: `useSyncExternalStore` (server=`false`) แทน `setState` ใน effect |
| **ผลทดสอบรันจริง** | `lint` ✅ 0 · `type-check` ✅ 0 · `build` ✅ 33 routes (novels Partial Prerender) · `test:content` ✅ 21/21 |
| **ยังค้าง** | bucket `novel-covers` ยังไม่สร้าง (ปกใช้ `/public/novel-covers/*.jpg`) · Owner Studio mock `src/lib/dashboard/novels.ts` ยังไม่ผูก DB · Reader ยังไม่มีตัวกรองหมวด/ฟอนต์/ธีม/Follow/แจ้งเตือน · **ไม่ commit/push จนกว่าคุณจะอนุมัติ** |

- `next.config.ts` ตอนนั้นมี `as: "*.css"` ใน Turbopack rule
- ผ่านการทดสอบ lint / `tsc` / build / runtime เช่นกัน แต่มีข้อจำกัดเรื่อง rebuild และ CSS Modules ตาม changelog ข้างต้น

### Template สำหรับเพิ่มประวัติครั้งถัดไป

```markdown
### YYYY-MM-DD — <หัวข้อ> · <ป้ายสถานะ>
- ประเภท: เพิ่ม / แก้ไข / ลบ / ทดลอง / พักไว้
- สถานะก่อน → หลัง: ⏳ → 🧪 → ✅ (หรือคงเดิม)
- ไฟล์ที่เพิ่ม / แก้ / เลิกใช้
- ผลทดสอบ: lint / tsc / build / runtime / manual (ต้องมาจากการรันจริง)
- สิ่งที่ยังค้าง / เงื่อนไขที่จะเลื่อนสถานะ
```

---

## 10) บันทึกการเติบโตของระบบ (Growth Log)

สรุปวงจรชีวิตของแต่ละส่วน: **วางแผน (⏳) → ทดลอง (🧪) → ใช้งานจริง (✅)** โดยอ้างอิงบันทึกในหัวข้อ 9

| ส่วนของระบบ | วางแผน / เตรียม | ทดลอง | ใช้งานจริง | สถานะปัจจุบัน |
|---|---|---|---|---|
| Tailwind v4 + design tokens (`tailwind.css`) | 2026-12-01 | 2026-12-01 (`4.3.3` → `4.3.5`) | 2026-12-01 | ✅ |
| Home page: Animated Cards + Parallax | 2026-12-01 | 2026-12-01 | 2026-12-01 | ✅ |
| Home page: Cinematic Hero (GSAP timeline + ScrollTrigger) | 2026-12-01 | 2026-12-01 (ระยะ 1–2) | 2026-12-01 | ✅ |
| Home page: 3D Cosmic Background (Three/R3F/Drei, lazy) | 2026-12-01 | 2026-12-01 | 2026-12-01 | ✅ |
| Home page: Assets (`novel-covers`, `gifts`, `scene-*`) | 2026-12-01 | 2026-12-01 | 2026-12-01 | ✅ (8/12 ปก · ไฟล์ที่เหลือ ⏳) |
| PostgreSQL 18.4 local (portable) | 2026-12-01 | 2026-12-01 | 2026-12-01 | ✅ (เครื่องมือ dev) |
| Prisma 7.10.1 + migrations + seed | 2026-12-01 | 2026-12-01 | — | ⏳ (แอปไม่เรียกใช้) |
| Supabase (Auth + `profiles` + `notes` + RPC) | 2026-12-01 | 2026-12-02 | 2026-12-02 | ✅ |
| Auth pages (iridescent theme) | 2026-12-02 | 2026-12-02 | 2026-12-02 | ✅ |
| Register (username check / avatar / country flags) | 2026-12-02 | 2026-12-02 (Phase 3) | 2026-12-02 | ✅ |
| Legal pages (`/terms`, `/privacy`, `/support`) | 2026-12-02 | 2026-12-02 | 2026-12-02 | ✅ (เนื้อหาฉบับร่าง) |
| Profile + `PATCH /api/profile` | 2026-12-01 | 2026-12-01 | 2026-12-01 | ✅ |
| Footer ลิขสิทธิ์ (ข้อความในหน้าแรก) | 2026-12-03 | 2026-12-03 | 2026-12-03 | ✅ → ถูกยกระดับเป็นแพลตฟอร์ม |
| Footer เล็กทุกหน้า + ปีอัตโนมัติ | 2026-12-03 | 2026-12-03 | 2026-12-03 | ✅ → รวมเข้าแม่แบบ |
| Footer แม่แบบ (`<Footer variant/tone>`) | 2026-12-03 | 2026-12-03 | 2026-12-03 | ✅ |
| **Footer ระดับแพลตฟอร์ม (`<PlatformFooter />`)** | 2026-12-03 | 2026-12-03 | **2026-12-03** | ✅ |
| ระบบป้ายสถานะ + กติกาการบันทึก (README) | 2026-12-03 | 2026-12-03 | 2026-12-03 | ✅ |
| `src/features/*` (novel / reader / studio) | 2026-12-01 | — | — | ⏳ |
| `src/services/*` (data-access layer) | 2026-12-01 | — | — | ⏳ |
| Wallet / Gifts จริง / Novel editor / Music studio / AI music | 2026-12-01 | — | — | ⏳ (placeholder) |
| Supabase Storage buckets | 2026-12-01 | — | — | ⏳ |
| Auth hero แบบวิดีโอ (`Star.mp4`) · `Text3D` · ฟอนต์แบรนด์ | 2026-12-01 | — | — | ⏳ |
| `zod` validation layer | 2026-12-02 | — | — | ⏳ |
| N1.9 Novels fidelity migration + seed 3/6 | 2026-12-09 | 2026-12-09 (dry-run PASS) | 2026-12-09 (APPLIED) | 🧪 |
| A0 Admin foundation (guard + /admin + staff nav) | 2026-12-09 | 2026-12-09 | 2026-12-09 (production verified) | 🧪 |
| Navbar Reader/Writer dropdowns + Home DB + Writer Studio prerender | 2026-12-09 | 2026-12-09 | 2026-12-09 (build + runtime smoke) | 🧪 |

### 10.1) บทเรียนที่บันทึกไว้ (Lessons learned)

| หัวข้อ | บทเรียน |
|---|---|
| Next 16 Cache Components | อ่าน `new Date()` ใน server component ตอน prerender ไม่ได้ → ใช้ client component + `useSyncExternalStore` (มี `ClientDate` และ `CopyrightYear` เป็นแบบอย่าง) |
| Footer ที่ mount ใน layout | ต้องเปลี่ยน page shell จาก `min-h-dvh` → `flex-1` ไม่งั้น footer จะถูกดันตกจอ (เกิน 1 viewport) |
| Route conflict | ไฟล์ `route.ts` และ `page.tsx` ใน path เดียวกันทำให้ **ทั้งแอป** เตรียมตัวไม่ผ่าน (ไม่ใช่แค่ route นั้น) — ต้องเลือกอย่างใดอย่างหนึ่ง |
| Prisma generate | หลังแก้ `schema.prisma` ต้อง `prisma generate` ก่อนใช้ client (seed ล้มเหลวถ้าไม่ generate) |
| Tailwind v4 | token หลักอยู่ใน `@theme` (CSS-first) · `tailwind.config.mts` เป็นชั้นเสริม · `images.qualities` ต้องประกาศก่อนใช้ quality อื่นนอกจาก 75 |
| Auth refactor | ระบบ HMAC + Prisma เดิมถูกแทนด้วย Supabase ทั้งหมด — โมเดล/สคริปต์ที่เกี่ยวข้องถูกพักไว้ (⏳) ไม่ลบ |

