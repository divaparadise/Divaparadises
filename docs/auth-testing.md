# Auth Testing — Login / Register (Divaparadises)

> อัปเดต **2026-12-02** · ใช้กับ `apps/divaparadises-web` (Next.js 16 · Prisma 7 · PostgreSQL local)

---

## 1) รันแอป

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web

# dev (แนะนำสำหรับการทดสอบด้วยมือ)
npm run dev            # http://localhost:3000

# production build (ทดสอบเหมือนของจริง)
npm run build
npm run start          # http://localhost:3000
```

> ⚠️ **ต้องรัน PostgreSQL ก่อน**: `E:\Divaparadises\database\PostgreSQL\start-postgres.cmd`
> ตรวจสถานะ: `status-postgres.cmd`

---

## 2) บัญชีทดสอบ

| Email | Password | สถานะ |
|---|---|---|
| `demo@divaparadises.local` | `Demo#2026!` | ACTIVE · emailVerified = true |

สร้างใหม่/กู้คืน: `npm run db:seed`

---

## 3) Smoke test อัตโนมัติ (แนะนำ)

```powershell
# ต้องเปิดเซิร์ฟเวอร์ไว้ก่อน
.\scripts\auth-smoke.ps1                                   # port 3000
.\scripts\auth-smoke.ps1 -BaseUrl http://localhost:3137     # ถ้าใช้ port อื่น
.\scripts\auth-smoke.ps1 -SkipRegister                      # ไม่สร้าง user ใหม่
```

ตรวจ 25 เคส: หน้า login/register · diagnostics · login สำเร็จ · cookie flags · dashboard/profile/API · รหัสผิด · อีเมลไม่มี · JSON ผิด · cookie ปลอม · rate limit + `Retry-After` · logout · register→verify→login

ผลลัพธ์: ตาราง PASS/FAIL + exit code (0 = ผ่านทั้งหมด)

---

## 4) ทดสอบด้วยมือ (browser)

| # | ขั้นตอน | คาดหวัง |
|---|---|---|
| 1 | เปิด `/register` → กรอกชื่อ 3–50 ตัวอักษร, อีเมลใหม่, รหัส ≥ 8 ตัว (ยืนยันตรงกัน) | ขึ้น "Account created successfully" + กล่องลิงก์ยืนยัน (Local only) |
| 2 | กด **เปิดลิงก์ยืนยันอีเมล** | ไป `/verify-email?status=success` → "Email verified successfully" |
| 3 | กด **ไปหน้า login** | `/login?registered=1&email=…` — อีเมลถูกเติมให้ + แบนเนอร์เขียว |
| 4 | กรอกรหัส → Login | เข้า `/dashboard` เห็น "Welcome back" + การ์ดโปรไฟล์ |
| 5 | เปิด `/profile` → แก้ Display Name → Save | ชื่อใหม่ขึ้นบน Dashboard ทันที |
| 6 | กด Logout | กลับ `/login` · เปิด `/dashboard` ตรง ๆ ต้องเด้งกลับ `/login` |
| 7 | Login ด้วย user ที่ยังไม่ยืนยัน | 403 + กล่องเหลือง "ขอลิงก์ยืนยันใหม่" (ลิงก์พาอีเมลไปด้วย) |
| 8 | ใส่รหัสผิด 6 ครั้ง | 429 · ข้อความไทยบอกเวลา + กล่องแนะวิธีรีเซ็ต |

---

## 5) Cookie: ทำไมต้องสนใจ

Session cookie ถูกตั้ง `Secure` **เฉพาะเมื่อคำขอเป็น HTTPS** (เดิมตัดสินจาก `NODE_ENV`)

| สภาพแวดล้อม | `Secure` | ผล |
|---|---|---|
| `npm run dev` + `http://localhost:3000` | ไม่มี | ✅ ใช้ได้ |
| `npm run start` + `http://localhost:3000` (Chrome/Edge/Firefox) | **ไม่มี** (auto) | ✅ ใช้ได้ |
| `npm run start` + `http://localhost:3000` (Safari เดิม ๆ) | ไม่มี | ✅ ใช้ได้ (ไม่โดนบล็อกเพราะไม่ใช่ Secure) |
| เปิดผ่าน LAN `http://192.168.x.x:3000` | ไม่มี | ✅ ใช้ได้ |
| หลัง reverse proxy/HTTPS (`x-forwarded-proto: https`) | **มี** | ✅ ปลอดภัยตามมาตรฐาน |
| override `COOKIE_SECURE=true` | มี | ใช้เมื่อ deploy จริงเบื้องหลัง HTTPS |

> ถ้าเจออาการ "login สำเร็จแต่เด้งกลับ /login" ให้เปิด DevTools → Application → Cookies ดูว่า `diva_session` ถูกเก็บหรือไม่

---

## 6) ถูกบล็อกด้วย "Too many attempts" ?

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web
npm run db:reset-rate-limits      # ล้างตาราง rate_limits ทั้งหมด
```

นโยบายปัจจุบัน (ตาราง `rate_limits`) — **นับเฉพาะครั้งที่สำเร็จจริง**:

| Action | Limit | Window | นับเมื่อ |
|---|---|---|---|
| `LOGIN` | 5 ครั้ง | 15 นาที | นับเมื่อ **รหัสผ่านผิด** เท่านั้น (login สำเร็จ = รีเซ็ตเป็น 0) |
| `REGISTER` | 3 บัญชี | 15 นาที | นับเมื่อ **สร้างบัญชีสำเร็จ** (409 อีเมลซ้ำ / validation ผิด = ไม่นับ) |
| `RESEND_VERIFICATION` | 3 ครั้ง | 1 ชั่วโมง | นับเมื่อ **ออก token ใหม่** (อีเมลไม่มีในระบบ / ยืนยันแล้ว = ไม่นับ) |

identifier = IP (`x-forwarded-for` → `x-real-ip` → `cf-connecting-ip`)
ถ้าไม่มี header เหล่านี้เลย (รันตรงบนเครื่อง) → fingerprint ของ `user-agent + accept-language`
→ แต่ละเบราว์เซอร์มี bucket ของตัวเอง (ทดสอบในเบราว์เซอร์เดียวกันหลายรอบจึงอาจชนกันได้ — รีเซ็ตด้วยคำสั่งข้างบน)

---

## 7) Diagnostics (ตรวจสุขภาพระบบ auth)

```powershell
curl.exe -s http://localhost:3000/api/auth/diagnostics
```

คืน JSON: `env` (มี AUTH_SECRET?, exposeVerificationUrl?), `cookie` (secure สำหรับคำขอนี้, protocol),
`db` (connected, counts, demoAccount, rateLimitRows)

- เปิดได้เสมอเมื่อ `NODE_ENV !== "production"`
- บน production ต้องส่ง header `x-diagnostics-token: <AUTH_DIAGNOSTICS_TOKEN>` (ถ้าตั้ง env นี้)

---

## 8) Email verification ในโหมดยังไม่ต่อ provider

`AUTH_EXPOSE_VERIFICATION_URL=true` (มีใน `.env` แล้ว) → API คืน `verificationUrl` ให้หน้าเว็บแสดง
และเซิร์ฟเวอร์ log ทุกครั้ง:

```text
[auth] verification link for you@example.com: /verify-email?token=…
```

> ⚠️ เมื่อต่อ email provider จริง ให้ตั้ง `AUTH_EXPOSE_VERIFICATION_URL=false`

---

## 9) เก็บกวาดหลังทดสอบ

```sql
-- ลบ account ที่สร้างจาก smoke test
DELETE FROM accounts WHERE email LIKE 'smoke+%@divaparadises.local';
-- ลบ token ที่ค้างของอีเมลที่ไม่มีในระบบแล้ว
DELETE FROM verification_tokens WHERE email NOT IN (SELECT email FROM accounts);
-- ล้างตัวนับ rate limit
DELETE FROM rate_limits;
```

---

## 10) ทดสอบด้วยเบราว์เซอร์จริง (ทำแล้ว 2026-12-02)

ใช้ **Microsoft Edge headless + puppeteer-core** กดฟอร์มจริง (ไม่ใช่ curl) ผล: **12/12 PASS ทั้ง dev และ production build**

| # | สถานการณ์ | ผล |
|---|---|---|
| A | `/login` แสดงฟอร์ม | PASS |
| B | `/dashboard` ไม่มี session → เด้ง `/login?from=/dashboard` | PASS |
| C | login รหัสผิด → ขึ้นกล่อง error | PASS |
| D | สมัครด้วยอีเมลซ้ำ → ขึ้นกล่อง error | PASS |
| E | รหัสสั้น → client validation | PASS |
| F1–F5 | register → เปิดลิงก์ยืนยัน → login → dashboard | PASS |
| G | มี session แล้วเปิด `/login` → เด้ง `/dashboard` | PASS |
| H | `/login?from=/profile` → login → `/profile` | PASS |

### ปัญหาที่เจอจากการทดสอบเบราว์เซอร์รอบก่อน (แก้แล้ว)

1. **REGISTER rate limit นับทุกความพยายาม** → สมัครซ้ำ 3 ครั้ง (409) ก็ถูกบล็อก 15 นาที
   → แก้: นับเฉพาะที่สร้างบัญชีสำเร็จ (increment ย้ายไปหลัง transaction สำเร็จ)
2. **error `unstable value Date.now()` ใน console (dev)** จาก `new Date()` ใน server component
   → แก้: `src/components/ui/client-date.tsx` (`useSyncExternalStore`) แสดงวันที่ฝั่ง client
   > ยังอาจเห็น warning นี้ใน `npm run dev` จาก PPR validation ของ route ที่เรียก `verifySessionToken` (ภายในใช้ `Date.now()`) — **production build ไม่มี** (ยืนยันแล้ว: console errors = 0)

---

## 11) ดีไซน์ใหม่ Login / Register — Split Screen (2026-12-02)

> อ้างอิงแนว Leonardo.AI · ภาพหน้าจอ: `docs/screenshots/`

### 11.1 โครงหน้า

```text
Desktop (≥lg)                          Mobile
┌──────────────┬─────────────────┐    ┌──────────────┐
│ AUTH PANEL   │  HERO PANEL     │    │ HERO BANNER  │  ← ภาพ + headline
│ 420px        │  วิดีโอ Star.mp4 │    ├──────────────┤
│              │  + gradient     │    │ AUTH PANEL   │
│ Logo         │  "ประตูสู่จักรวาล"│    │ (เต็มความกว้าง) │
│ OAuth ×3     │  chips: Fantasy │    │              │
│ ─── หรือ ─── │  Music Novel …  │    │              │
│ Continue w/  │                 │    │              │
│   Email      │                 │    │              │
│ Need Help?   │                 │    │              │
│ Terms/Privacy│                 │    │              │
└──────────────┴─────────────────┘    └──────────────┘
```

### 11.2 ไฟล์ที่สร้าง/แก้

| ไฟล์ | บทบาท |
|---|---|
| `components/auth/auth-shell.tsx` **(ใหม่)** | split layout + hero (วิดีโอ `Star.mp4` + poster `gifts/scene-01.jpg`) + `AuthBrand` + footer links |
| `components/auth/oauth-buttons.tsx` **(ใหม่)** | ปุ่ม Google · Facebook · X (disabled + ป้าย "เร็ว ๆ นี้" เพราะยังไม่ได้ตั้งค่า OAuth app) |
| `components/auth/auth-field.tsx` **(ใหม่)** | `AuthField` · `AuthInput` · `AuthSelect` + class ปุ่ม/อินพุตกลาง |
| `components/auth/login-panel.tsx` **(ใหม่)** | OAuth → กด **Continue with Email** แล้วค่อยเผยฟอร์ม (progressive disclosure) |
| `components/auth/login-form.tsx` | เปลี่ยนชื่อจาก `LoginForm.tsx` + ใช้ field ใหม่ (logic เดิม: `code`, rate-limit, verify hint) |
| `components/auth/register-form.tsx` | ฟอร์มใหม่ 8 ฟิลด์: Account Name · Username · Email · Phone · Gender · Country · Password · Confirm |
| `app/login/page.tsx` · `app/register/page.tsx` | ใช้ `AuthShell` + metadata ใหม่ |
| `app/terms` · `app/privacy` · `app/support` **(ใหม่)** | หน้า legal/support (กัน footer 404) + `components/layout/legal-page.tsx` |

### 11.3 Schema/RBAC ที่เพิ่ม

| เปลี่ยน | รายละเอียด |
|---|---|
| migration **`20261202044005_add_profile_identity_fields`** (migration ที่ 9) | `profiles.username` (UNIQUE) · `profiles.phone_number` · `profiles.gender` |
| API `POST /api/auth/register` | รับ `username` (required, `^[a-z0-9_]{3,20}$`) · `phoneNumber` (optional, `+?digits`) · `gender` (`MALE/FEMALE/OTHER/UNDISCLOSED`) · `country` (ISO 2–3 ตัว) · ตรวจ username ซ้ำ → **409** |

### 11.4 ผลทดสอบเบราว์เซอร์จริง (Edge headless)

```text
PASS 1a) desktop split: hero panel visible
PASS 1b) OAuth buttons present (disabled)
PASS 1c) email form hidden by default
PASS 1d) Continue with Email reveals form
PASS 1e) login -> /dashboard
PASS 2a) all 8 register fields rendered
PASS 2b) register succeeds + verification link
PASS 2c) verify link works
PASS 2d) new user login -> /dashboard
PASS 3a) mobile: desktop hero hidden
PASS 3b) mobile: banner image shown
PASS 3c) mobile: no horizontal scroll (390/390)
===== PASS 12/12   FAIL 0 (console errors = 0) =====
```

+ `auth-smoke.ps1` (HTTP 30 เคส) → **30/30** · `lint 0` · `tsc 0` · `build Compiled successfully`

### 11.5 ข้อจำกัดที่ต้องรู้

| เรื่อง | สถานะ |
|---|---|
| OAuth Google / Facebook / X | **ยังไม่ทำงาน** — ปุ่มถูก disable + ป้าย "เร็ว ๆ นี้" (ยังไม่มี client id/secret) |
| "Continue with Email" | เผยฟอร์มในหน้าเดิม (ไม่พาไป `/register` ทันที) เพื่อให้ล็อกอินด้วยอีเมลได้จริง — ลิงก์ "สมัครสมาชิก" อยู่ใต้ฟอร์ม |
| Terms / Privacy / Support | เป็น **ฉบับร่าง** (ข้อความตัวอย่าง) — ควรตรวจทานก่อนเปิดจริง |
| Hero video | `public/video/gif/Star.mp4` (3 MB) + poster — ถ้าต้องการ Three.js galaxy เพิ่มทีหลังได้ |

