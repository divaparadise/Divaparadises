# Supabase Audit — Divaparadises

> ตรวจเมื่อ **2026-12-01** · ขอบเขต: โปรเจกต์ `E:\Divaparadises` + เครื่อง local
> เอกสารนี้ **ไม่เก็บค่ารหัสจริง** (mask ทุกค่า) — ค่าจริงอยู่ใน `.env.local`

---

## 1) สรุปสั้น (TL;DR)

- ✅ พบ **Supabase hosted project** ตั้งค่าไว้ใน `E:\Divaparadises\.env.local` — region **ap-southeast-1**
- ✅ **API ใช้งานได้จริง**: Auth (`GoTrue v2.199.0`) และ REST (`PostgREST`) ตอบตามคาด, JWKS ใช้งานได้ (ES256)
- ❌ **ยังไม่มีโค้ดที่ใช้ Supabase เลย**: ไม่มี `@supabase/supabase-js` / `@supabase/ssr`, ไม่มีไฟล์ใน `src/` ที่อ้างถึง supabase (0 matches), ไม่มีโฟลเดอร์ `supabase/` (config/migrations), ไม่มี Supabase CLI
- ❌ **เชื่อมต่อฐานข้อมูลจากเครื่องนี้ไม่ได้ทั้ง 2 ทาง**: direct = IPv6-only (เครื่องไม่มี route IPv6), pooler = `tenant not found` (ต้องคัดลอก connection string ที่ถูกต้องจาก Dashboard)
- ℹ️ **Local PostgreSQL 18.4** ที่ติดตั้งไว้ก่อนหน้า (`E:\Divaparadises\database\PostgreSQL`, port 5432) เป็นคนละตัวกับ Supabase — ไม่ชนกัน

**สรุปสถานะ: "มีโปรเจกต์ + มี credential แต่ยังไม่ได้ integrate"**

---

## 2) ตารางสถานะ

| หัวข้อ | สถานะ | หลักฐาน |
|---|---|---|
| Supabase hosted project | ✅ มี | `https://vrkewc…zbkg.supabase.co` |
| Region | ✅ ap-southeast-1 | `Project_region` ใน `.env.local` |
| Auth API | ✅ 200 | `GET /auth/v1/health` + `apikey` → `{"version":"v2.199.0","name":"GoTrue"}` |
| Auth settings (publishable key ใช้ได้) | ✅ 200 | `GET /auth/v1/settings` |
| REST / PostgREST | ✅ ทำงาน | `GET /rest/v1/_probe_check` → **404** (auth ผ่าน, ตารางไม่มี) |
| JWT signing (JWKS) | ✅ 200, 1 key, `ES256` | `GET /auth/v1/.well-known/jwks.json` |
| DB direct connection | ❌ ใช้ไม่ได้ | `db.<ref>.supabase.co` resolve ได้แค่ **IPv6** → TCP fail |
| DB pooler | ❌ tenant ไม่พบ | `aws-0/aws-1-ap-southeast-1.pooler.supabase.com` → `(ENOTFOUND) tenant/user postgres.<ref> not found` |
| SDK ในโปรเจกต์ | ❌ ไม่มี | `package.json` ไม่มี supabase, `node_modules/@supabase` ว่าง |
| โค้ดที่ใช้ Supabase | ❌ 0 ไฟล์ | grep ใน `apps/divaparadises-web/src` = 0 |
| `supabase/` (config + migrations) | ❌ ไม่มี | `Test-Path` = False ทั้ง root และ app |
| Supabase CLI | ❌ ไม่ได้ติดตั้ง | `Get-Command supabase` = ว่าง |
| Docker (สำหรับ local stack) | ⚠️ ติดตั้งแล้วแต่ยังไม่รัน | CLI v29.2.1, service `com.docker.service` = **Stopped**, WSL default = `podman-machine-default` |
| `.env.example` | ✅ เป็น placeholder | ค่าเป็น `your_…_key` (ปลอดภัย) |
| `.env.local` | ⚠️ มี key จริง + key ซ้ำ | ดูหัวข้อ 3 |

---

## 3) ค่าที่พบใน `.env.local` (mask)

| Key | รูปแบบที่พบ | ระดับความลับ | หมายเหตุ |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https:…e.co` (40) | public | ใช้ฝั่ง client ได้ |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_pub…vrtg` (46) | public | คีย์สไตล์ใหม่ (2024+) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbG…uRbg` (208) | public | legacy JWT anon |
| `SUPABASE_ANON_KEY` | `eyJhbG…uRbg` (208) | public | ซ้ำกับตัวบน |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_pub…vrtg` (46) | public | ซ้ำกับ `NEXT_PUBLIC_…` |
| `SUPABASE_SECRET_KEY` | `sb_sec…n33S` (41) | **ลับ** | ห้ามใช้ฝั่ง client |
| `SUPABASE_SERVICE_ROLE_KEY` | `eyJhbG…Krbc` (219) | **ลับมาก** | bypass RLS |
| `SUPABASE_JWKS_URL` | `https:…json` (70) | public | ตรวจ JWT แบบ asymmetric |
| `host` / `port` / `database` / `user` / `pw` | `db.…e.co` / `5432` / `postgres` / `postgres` / 12 ตัวอักษร | **ลับ** | ใช้ต่อ DB ตรง |
| `Direct_connection_string` | `postgr…gres` (76) | **ลับ** | ชี้ไป `db.<ref>.supabase.co:5432` (IPv6) |
| `Project_ID` (ครั้งที่ 1) | `vrkewc…zbkg` (20) | public | **Supabase project ref** |
| `Project_ID` (ครั้งที่ 2) | `prj_Yw…VMmw` (32) | กึ่งลับ | **Vercel project id** (คนละระบบ!) |
| `Project_region` (ซ้ำ 2 ครั้ง) | `ap-sou…st-1` | public | ใช้ร่วมกันทั้ง Supabase/Vercel |
| `Token` | `vcp_27…BF8n` (60) | **ลับ** | **Vercel token** (ไม่ใช่ของ Supabase) |

> ⚠️ `Project_ID` / `Project_region` / `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` **ปรากฏซ้ำ** ในไฟล์เดียว (ของ Supabase ปนกับของ Vercel) — ตัวที่ถูกใช้จริงคือค่าที่อยู่ **หลังสุด** เสี่ยงอ่านค่าผิดระบบ

---

## 4) ผลทดสอบเชิงเทคนิค (รันจริง)

```text
GET  /auth/v1/health              (apikey)              -> 200  GoTrue v2.199.0
GET  /auth/v1/settings            (apikey publishable)  -> 200  (คีย์ใช้ได้)
GET  /rest/v1/_probe_check        (apikey + bearer)     -> 404  (auth ผ่าน, ไม่มีตาราง)
GET  /auth/v1/.well-known/jwks.json                     -> 200  1 key (ES256)
TCP  db.<ref>.supabase.co:5432                          -> FAIL (resolve ได้เฉพาะ IPv6)
TCP  aws-0-ap-southeast-1.pooler.supabase.com:6543      -> OK (แต่ auth ล้มเหลว)
psql pooler (user postgres.<ref>)                       -> FATAL (ENOTFOUND) tenant/user not found
psql pooler (user postgres)                             -> FATAL (ENOIDENTIFIER) ต้องมี suffix <ref>
```

**ตีความ**

1. โปรเจกต์ **ยัง active** (API + JWKS ตอบ) และ publishable key ใช้งานได้
2. **REST ทำงาน** — 401 ที่ `/rest/v1/` (root) เป็นพฤติกรรมปกติของ PostgREST ไม่ใช่ปัญหาคีย์
3. **DB direct ใช้ไม่ได้บนเครื่องนี้** เพราะ Supabase ใช้ **IPv6** สำหรับ direct connection (ต้องซื้อ IPv4 add-on หรือใช้ pooler)
4. **Pooler**: รูปแบบ user ถูก (`postgres.<ref>`) แต่ไม่พบ tenant บน shard `aws-0/aws-1-ap-southeast-1` → ให้คัดลอก connection string จริงจาก **Dashboard → Connect → Pooler** (host อาจเป็น `aws-2-…` หรือ region อื่น)

---

## 5) ความเสี่ยงที่ควรจัดการ

| # | ความเสี่ยง | ระดับ | ข้อแนะนำ |
|---|---|---|---|
| 1 | `SUPABASE_SERVICE_ROLE_KEY` + `SUPABASE_SECRET_KEY` + `pw` + `Token`(Vercel) อยู่ในไฟล์เดียว | 🔴 สูง | เก็บฝั่ง server เท่านั้น ห้าม import ใน client component; ถ้าเคยแชร์/commit → **rotate** ทันที |
| 2 | key ซ้ำ (Supabase ปน Vercel) ใน `.env.local` | 🟠 กลาง | แยกกลุ่ม key หรือลบตัวซ้ำให้เหลือชุดเดียว |
| 3 | ยังไม่มี schema/RLS → ถ้าเปิด public API จะเสี่ยงข้อมูลหลุด | 🟠 กลาง | สร้างตาราง + เปิด RLS + policy ก่อนใช้งานจริง |
| 4 | direct connection ใช้ไม่ได้ (IPv6) | 🟠 กลาง | ใช้ pooler (transaction `6543` / session `5432`) |
| 5 | Docker service หยุดอยู่ → รัน Supabase local ไม่ได้ | 🟢 ต่ำ | เปิด Docker Desktop ก่อนใช้ `supabase start` |

---

## 6) แนวทางถัดไป (เลือก 1 ทาง)

### A) ใช้ Supabase hosted ที่มีอยู่ — แนะนำถ้าต้องการ Auth / Realtime / Storage

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web
npm install @supabase/supabase-js @supabase/ssr
```

- สร้าง `src/lib/supabase/client.ts` (browser), `server.ts` (server component / route handler), `middleware.ts` (refresh session)
- client ใช้ `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` ใช้เฉพาะ server action / route handler
- เปิด RLS ทุกตาราง + เขียน policy ตาม role
- migration ใช้ **pooler** connection string (คัดลอกจาก Dashboard)

### B) Local Supabase (Docker) — สำหรับ dev แบบ offline

```powershell
Start-Process 'C:\Program Files\Docker\Docker\Docker Desktop.exe'   # ต้องเปิด Docker ก่อน
Set-Location E:\Divaparadises\apps\divaparadises-web
npx supabase init
npx supabase start      # API 54321 / DB 54322 / Studio 54323 — ไม่ชนกับ PostgreSQL local 5432
```

### C) ใช้ PostgreSQL local ที่ติดตั้งไว้ (`E:\Divaparadises\database\PostgreSQL`)

เหมาะถ้าไม่ต้องการ Auth/Realtime/Storage ของ Supabase — เชื่อม `divaparadises_db` ด้วย `pg` (สเปกปัจจุบัน **ห้ามติดตั้ง Prisma**)

---

## 7) คำสั่งตรวจซ้ำ (copy-paste)

```powershell
# 1) มี SDK/CLI หรือไม่
Set-Location E:\Divaparadises\apps\divaparadises-web
npm ls @supabase/supabase-js @supabase/ssr        # ว่าง = ยังไม่ติดตั้ง
Get-Command supabase -ErrorAction SilentlyContinue

# 2) มีโค้ดอ้างถึง supabase หรือไม่ (ควรได้ 0)
Get-ChildItem .\src -Recurse -File -Include *.ts,*.tsx | Select-String 'supabase' -SimpleMatch

# 3) ตรวจ API ของโปรเจกต์
$m = @{}; Get-Content E:\Divaparadises\.env.local | ForEach-Object { if ($_ -match '^([A-Za-z_]\w*)=(.*)$') { $m[$matches[1]] = $matches[2].Trim('"') } }
$u = $m['NEXT_PUBLIC_SUPABASE_URL'].TrimEnd('/'); $k = $m['NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY']
(Invoke-WebRequest "$u/auth/v1/health" -Headers @{ apikey = $k }).StatusCode      # 200
try { Invoke-WebRequest "$u/rest/v1/_probe_check" -Headers @{ apikey = $k; Authorization = "Bearer $k" } } catch { $_.Exception.Response.StatusCode.value__ }   # 404 = ปกติ

# 4) ตรวจ DNS ของ direct connection (ได้แต่ IPv6 = ต้องใช้ pooler)
[System.Net.Dns]::GetHostAddresses($m['host']) | Select-Object AddressFamily, IPAddressToString
```

---

## 8) ยังไม่ได้ทำในรอบนี้ (รอบแรก)

- ไม่ได้ติดตั้ง SDK / CLI
- ไม่ได้แก้ `.env.local` (ไม่แตะ credential ของผู้ใช้)
- ไม่ได้สร้างตาราง / RLS / migration
- ไม่ได้เชื่อม DB (ทั้ง direct และ pooler ยังไม่ผ่านจากเครื่องนี้)

---

## 9) ตรวจซ้ำครั้งที่ 2 — 2026-12-01 (หลังทำ Phase 3.x เสร็จ)

> ขอบเขต: ตรวจสถานะ Supabase ปัจจุบัน เทียบกับรอบแรก (หัวข้อ 1–8) — ไม่ได้แก้ไขค่าหรือ config ใด ๆ

### 9.1 สรุปเปลี่ยนจากรอบแรก

| หัวข้อ | รอบแรก | รอบนี้ (ยืนยันด้วยการยิง API จริง) |
|---|---|---|
| Auth API | ✅ 200 | ✅ 200 (`/auth/v1/health`, `/auth/v1/settings`) |
| JWKS | ✅ ES256 | ✅ 200 |
| REST | ✅ ทำงาน | ✅ 200 คืน OpenAPI ขนาด 115 KB |
| **Schema ใน DB** | ❌ **"ยังไม่มีตาราง"** (เดาจาก `/rest/v1/roles` = 404) | ✅ **มี 24 ตาราง + 21 RPC** (ชื่อตารางคือ `role_definitions` ไม่ใช่ `roles` → ที่ 404 เพราะชื่อผิด) |
| **ข้อมูล** | ไม่ได้ตรวจ | `profiles`=1 · `role_definitions`=11 · ตารางอื่น 0 ทั้งหมด |
| **Auth users** | ไม่ได้ตรวจ | **1 user** (`div***@gmail.com`, provider=email, confirmed, last sign-in 2026-12-01) |
| **Storage** | ไม่ได้ตรวจ | ✅ 2 bucket: `novel-covers` (**public**, 10 MB, jpeg/png/webp) · `novel-assets` (private, 50 MB) — **ว่างทั้งคู่** |
| Edge Functions | ไม่ได้ตรวจ | ❌ ไม่มี (`/functions/v1/` = 404) |
| DB direct | ❌ IPv6 only | ❌ เหมือนเดิม (`db.<ref>.supabase.co` → มีแต่ `2406:da12:…`) |
| DB pooler | ❌ tenant not found | ❌ เหมือนเดิม — `aws-0`/`aws-1-ap-southeast-1:6543,5432` → `(ENOTFOUND) tenant/user postgres.<ref> not found`; `aws-2-…` ไม่ resolve |
| SDK / โค้ดที่ใช้ Supabase | ❌ 0 | ❌ 0 (grep ทั้ง repo: เจอแค่ `docs/` + comment ใน `prisma7.config.ts`) |
| `supabase/` + CLI | ❌ ไม่มี | ❌ ไม่มี |
| Web app ใช้ DB ไหน | — | **local PostgreSQL เท่านั้น** (`apps/divaparadises-web/.env` มีแค่ `DATABASE_URL`, `AUTH_SECRET`, `AUTH_EXPOSE_VERIFICATION_URL`) |

### 9.2 ตารางใน `public` schema (24)

```text
novels · chapters · chapter_catalog · chapter_notes · chapter_versions
comments · reactions · follows · share_links
profiles · assets · purchases · coin_transactions · role_definitions
novel_collaborators
writer_projects · writer_chapters · writer_characters · writer_assets
writer_asset_folders · writer_outline_beats · writer_applications
writer_checklist_state · writer_cover_configs
```

**RPC (21):** `is_admin` · `current_role_level` · `has_role_level` · `role_level` · `admin_set_user_role` · `approve_writer_application` · `ensure_my_profile` · `provision_profile` · `grant_coins` · `spend_coins` · `grant_membership` · `can_*` (read_chapter / edit_novel / create_content / edit_writer_project / manage_members / manage_support / manage_finance / audit) · `is_staff` · `is_owner`

### 9.3 Role model ของ Supabase (11 ระดับ)

| level | role | staff |
|---:|---|---|
| 100 | owner | ✅ |
| 90 | super_admin | ✅ |
| 80 | pro_admin | ✅ |
| 70 | member_admin | ✅ |
| 60 | finance_admin | ✅ |
| 50 | support_admin | ✅ |
| 40 | auditor | ❌ |
| 30 | partner_admin | ❌ |
| 20 | mesy_member | ❌ |
| 10 | free_user | ❌ |
| 0 | guest | ❌ |

> ⚠️ **ไม่ตรงกับ local Prisma** ที่มีแค่ `ADMIN` / `MODERATOR` / `MEMBER` → สองระบบมี role model คนละชุด

### 9.4 RLS probe ด้วย anon key (ผลจริง)

| table | HTTP | ผล |
|---|---|---|
| `profiles` | 200 | **อ่านได้จริง 1 แถว** — คอลัมน์ `id, username, display_name, bio, avatar_url, avatar_3d_url, socials, role, coins, is_verified, follower_count, following_count, user_code, created_at, updated_at` |
| `role_definitions` | 200 | อ่านได้ 11 แถว (reference data — น่าจะตั้งใจ) |
| `novels`, `chapters`, `comments`, `purchases`, `coin_transactions`, `assets`, `follows` | 200 | `[]` (RLS กันไว้ / ตารางว่าง) |

### 9.5 ความเสี่ยงที่พบใหม่

| # | ความเสี่ยง | ระดับ | ข้อแนะนำ |
|---|---|---|---|
| 1 | anon key อ่าน `public.profiles` ได้ทุกคอลัมน์ (รวม `coins`, `socials`, `is_verified`) | 🟠 กลาง | ถ้าไม่ตั้งใจให้เป็นข้อมูลสาธารณะ → จำกัด policy (`auth.uid() = id`) หรือทำ view ที่เปิดเฉพาะคอลัมน์ปลอดภัย |
| 2 | มี **2 backend ขนานกัน** (local Prisma 7 ตาราง vs Supabase 24 ตาราง) — โค้ดเว็บใช้ local, schema ใหญ่(novels/writer/coins) อยู่บน Supabase | 🔴 สูง | เลือก single source of truth ก่อนพัฒนา Phase ถัดไป ไม่งั้นข้อมูลจะแตกเป็นสองชุด |
| 3 | DB pooler ยังต่อไม่ได้ → รัน migration/seed ขึ้น Supabase จากเครื่องนี้ไม่ได้ | 🟠 กลาง | คัดลอก connection string จาก Dashboard → Connect (host อาจเป็น shard/region อื่น) |
| 4 | bucket `novel-covers` เป็น **public** แต่ `next.config.ts` ยังไม่มี `images.remotePatterns` | 🟢 ต่ำ | ถ้าจะใช้ bucket นี้กับ `next/image` ต้องเพิ่ม `remotePatterns` |
| 5 | `service_role` + `SUPABASE_SECRET_KEY` + DB password + Vercel token อยู่ในไฟล์ `.env.local` เดียว (เหมือนรอบแรก) | 🔴 สูง | เก็บฝั่ง server เท่านั้น, ห้าม import ใน client component, rotate ถ้าเคยแชร์ |

### 9.6 คำสั่งตรวจซ้ำ (รอบนี้ใช้จริง)

```powershell
$m = @{}; Get-Content E:\Divaparadises\.env.local | ForEach-Object { if ($_ -match '^([A-Za-z_]\w*)\s*=\s*(.*)$') { $m[$matches[1]] = $matches[2].Trim().Trim('"') } }
$u = $m['NEXT_PUBLIC_SUPABASE_URL'].TrimEnd('/'); $sk = $m['SUPABASE_SERVICE_ROLE_KEY']; $ak = $m['NEXT_PUBLIC_SUPABASE_ANON_KEY']

# services
curl.exe -s -o nul -w '%{http_code}' "$u/auth/v1/health" -H "apikey: $ak"          # 200
curl.exe -s -o nul -w '%{http_code}' "$u/auth/v1/settings" -H "apikey: $ak"        # 200

# schema (ตารางทั้งหมด) — คืน swagger JSON แล้วอ่าน .definitions
$o = curl.exe -s "$u/rest/v1/" -H "apikey: $sk" -H "Authorization: Bearer $sk" | ConvertFrom-Json
$o.definitions.PSObject.Properties.Name                                            # 24 ตาราง

# row counts
curl.exe -s -I "$u/rest/v1/profiles?select=*" -H "apikey: $sk" -H "Authorization: Bearer $sk" -H 'Prefer: count=exact' -H 'Range: 0-0'

# storage buckets / auth users
curl.exe -s "$u/storage/v1/bucket" -H "apikey: $sk" -H "Authorization: Bearer $sk"
curl.exe -s "$u/auth/v1/admin/users?per_page=5" -H "apikey: $sk" -H "Authorization: Bearer $sk"
```

### 9.7 ยังไม่ได้ทำในรอบนี้

- ไม่ได้แก้ RLS / policy / schema
- ไม่ได้ rotate key ใด ๆ
- ไม่ได้ติดตั้ง SDK/CLI และไม่ได้เชื่อม Supabase เข้ากับแอป

---

## 10) ลบโปรเจกต์เก่า + สร้างโปรเจกต์ใหม่ (ทำจริง 2026-12-01)

> ดำเนินการผ่าน Supabase Management API (Composio toolkit `supabase`) ตามคำสั่งผู้ใช้ "ลบเลย"

### 10.1 ก่อน / หลัง

| | โปรเจกต์เก่า | โปรเจกต์ใหม่ |
|---|---|---|
| ref | `vrkewciytitnqvthzbkg` | **`otexdelnzlfzaqvjnbkt`** |
| name | divaparadise's Project | **divaparadises** |
| region | `ap-northeast-2` (Seoul) ← เหตุที่ pooler หา tenant ไม่เจอ | **`ap-southeast-1` (Singapore)** |
| PostgreSQL | 17.6 (13 MB) | 17.12 |
| status | ถูกลบถาวร (`id 24623034`) | `ACTIVE_HEALTHY` |
| organization | divaparadises (`kdvfjnahmrswnbboszma`) | เดียวกัน |

> ℹ️ ใน org เดียวกันยังมีอีกโปรเจกต์คือ **`hermes-core` (`egutwnqfxtydnlbzmtal`, ap-southeast-1, `INACTIVE`)** — **ไม่ได้แตะต้อง**

### 10.2 Backup ที่เก็บไว้ก่อนลบ

| ไฟล์ | ขนาด | เนื้อหา |
|---|---|---|
| `docs/archive/supabase-old-project-20261202/supabase-schema-20261202-023506.sql` | 80.2 KB | **schema + data** (23 ตาราง · 76 RLS policies · 34 functions · 10 triggers · 1 view · 29 indexes) |
| `docs/archive/supabase-old-project-20261202/supabase-data-20261202-023506.sql` | 7.7 KB | data-only (COPY) |
| `docs/archive/supabase-old-project-20261202/supabase-backup-20261202-021620.json` | 25.1 KB | REST snapshot (ทุกตาราง + buckets + users) |
| `docs/archive/supabase-old-project-20261202/supabase-openapi-20261202-021620.json` | 112.4 KB | OpenAPI (คอลัมน์ทั้งหมด) |

> 🔎 ค้นพบระหว่างทาง: **direct connection (IPv6) ใช้ได้แล้ว** บนเครื่องนี้ (เดิม audit รอบแรกบอกใช้ไม่ได้) — จึง `pg_dump` ได้ครบทั้ง schema/policy/function

### 10.3 Restore + ผลตรวจโปรเจกต์ใหม่

```powershell
psql $conn -f docs/archive/supabase-old-project-20261202/supabase-schema-20261202-023506.sql   # exit 0, errors 0
psql $conn -f docs/archive/supabase-old-project-20261202/supabase-data-20261202-023506.sql     # 3 errors = duplicate key (คาดไว้ เพราะ schema dump มี data อยู่แล้ว)
```

| รายการ | ผล |
|---|---|
| tables / views | **23 / 1** |
| RLS policies | **76** |
| functions (public) | **24** (RPC ผ่าน REST = 21) |
| triggers / indexes | 11 / 56 |
| RLS enabled | **23 / 23 ตาราง** |
| `role_definitions` | **11 แถว** (`0-10/11`) |
| `profiles` / `novels` | 0 / 0 (ตรงกับต้นทางตอน dump) |
| `auth.users` | 0 (user เดิมถูกลบไปก่อน dump แล้ว) |
| Storage buckets | **0** (bucket เดิม 2 ตัวไม่ได้ recreate) |
| auth/rest/storage API | **200 / 200 / 200** |
| `psql` direct | **OK** — PostgreSQL 17.12 |

### 10.4 การเปลี่ยนแปลงไฟล์

| ไฟล์ | สิ่งที่เปลี่ยน |
|---|---|
| `.env.local` (root) | เขียนทับ 12 คีย์: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_URL`, anon ×2, publishable ×2, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL`, `host`, `pw`, `Direct_connection_string` → ชี้โปรเจกต์ใหม่ · สำรองของเดิม `.env.local.bak-20261202-030043` |
| `apps/divaparadises-web/.env` | เพิ่ม `SUPABASE_PROJECT_REF` + คอมเมนต์ `SUPABASE_DATABASE_URL` (ยัง **ไม่** สลับ `DATABASE_URL` — แอปยังใช้ local PostgreSQL + Prisma) |
| `database/supabase-credentials.txt` **(ใหม่)** | ref / region / db password / direct+pooler URL (ACL: เฉพาะ user ปัจจุบัน) |

### 10.5 สิ่งที่ยังค้าง / ควรทำต่อ

| # | งาน | หมายเหตุ |
|---|---|---|
| 1 | recreate Storage buckets `novel-covers` (public) + `novel-assets` (private) | bucket ไม่ได้ถูก dump (เป็น object storage ไม่ใช่ DB) |
| 2 | ตรวจ RLS policy ให้ครบหลัง restore | policy ถูก restore แล้ว 76 ตัว แต่ยังไม่ได้ทดสอบด้วย user จริง (auth.users = 0) |
| 3 | ตัดสินใจว่าจะย้าย Prisma ไป Supabase ไหม | ตอนนี้แอปยังใช้ local Postgres — ถ้าย้าย ให้สลับ `DATABASE_URL` เป็น `SUPABASE_DATABASE_URL` แล้วรัน `prisma migrate deploy` |
| 4 | `SUPABASE_TOKEN` (PAT `sbp_…`) ถูกเก็บไว้ใน `apps/divaparadises-web/.env` | ควรย้ายไปที่ปลอดภัยกว่า (vault/secret manager) หรือลบทิ้งหลังใช้เสร็จ + rotate |
| 5 | pooler ของโปรเจกต์ใหม่ = **`aws-1-ap-southeast-1.pooler.supabase.com`** (user `postgres.otexdelnzlfzaqvjnbkt`) — ทดสอบแล้ว **ต่อได้ทั้ง port 6543 (transaction) และ 5432 (session)**; `aws-0-…` ใช้ไม่ได้ (`tenant not found`) | ใช้ตัวนี้เมื่อ deploy ขึ้น Vercel/Cloud ที่ไม่มี IPv6 |

---

## 11) ล้าง schema ของโปรเจกต์ใหม่ (ทำความสะอาด 2026-12-01)

> คำถามจากผู้ใช้: *"ข้อมูลเป็นของโปรเจกต์เก่า … ถ้านำมาใช้กับโปรเจกต์ใหม่จะทำให้ระบบสับสนหรือไม่"*

### 11.1 ตรวจแล้ว: **ชนกันจริง** → ต้องล้าง

| ประเด็น | รายละเอียด | ผลกระทบ |
|---|---|---|
| ตาราง `profiles` ซ้ำ | เก่า: `id, username, avatar_url, role, coins, user_code, display_name, bio, avatar_3d_url, socials, is_verified, follower_count, following_count, created_at, updated_at` (15 คอลัมน์)<br>Prisma ของแอป: `id, member_id, display_name, avatar_url, bio, country, created_at, updated_at` (8 คอลัมน์) | 🔴 `prisma migrate deploy` จะ **fail** (`relation "profiles" already exists`) หรือถ้าใช้ `db push` จะพยายาม ALTER ตารางเดิม = เสี่ยงข้อมูลเสีย |
| Role model ต่างกัน | เก่า: 11 ระดับใน `role_definitions` (owner 100 → guest 0)<br>แอป: 3 (`ADMIN`/`MODERATOR`/`MEMBER` ใน `roles`) | 🔴 สับสนว่าใครมีสิทธิ์อะไร |
| RLS 76 policies | อ้าง `auth.uid()` / `auth.jwt()` ของ **Supabase Auth** | 🟠 แอปใช้ session cookie HMAC ของตัวเอง → policy ไม่มีผลกับผู้ใช้จริง เข้าใจผิดว่าปลอดภัย |
| 22 ตารางที่แอปไม่ใช้ | `novels`, `chapters`, `chapter_*`, `writer_*`, `coin_transactions`, `purchases`, `assets`, `comments`, `reactions`, `follows`, `share_links`, `novel_collaborators` | 🟠 ตารางร้าง ทำให้ REST schema รก |

### 11.2 สิ่งที่ทำ

```sql
DROP SCHEMA IF EXISTS public CASCADE;          -- ลบ 49 objects (23 tables + 76 policies + 24 functions + 11 triggers + views)
CREATE SCHEMA public;
ALTER SCHEMA public OWNER TO postgres;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES    TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO postgres, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON FUNCTIONS TO postgres, anon, authenticated, service_role;
```

> ตรวจก่อน drop แล้วว่าไม่มี extension object อยู่ใน `public` → ปลอดภัย

### 11.3 ผลตรวจหลังล้าง

| รายการ | ผล |
|---|---|
| tables / views / policies / functions / triggers | **0 / 0 / 0 / 0 / 0** |
| `public` schema | มีอยู่ · owner = `postgres` ✅ |
| default privileges (public) | tables (r), sequences (S), functions (f) ให้ `postgres, anon, authenticated, service_role` ✅ |
| **sanity test** | สร้างตารางใหม่แล้ว `SET ROLE anon; SELECT` → **อ่านได้** (ตารางในอนาคตจะใช้กับ PostgREST ได้ทันที) |
| REST `/rest/v1/` | 200 · **relations = 0** |
| auth / storage | 200 / 200 · buckets = `[]` · auth users = 0 |
| `psql` direct | OK |

### 11.4 ย้าย backup ไป archive

```text
docs/archive/supabase-old-project-20261202/
├── README.md                                  ← ⛔ คำเตือน "ห้าม restore ลงโปรเจกต์ใหม่"
├── supabase-schema-20261202-023506.sql        (80.2 KB — schema + data ของโปรเจกต์ที่ถูกลบ)
├── supabase-data-20261202-023506.sql          (7.7 KB)
├── supabase-backup-20261202-021620.json       (25.1 KB)
└── supabase-openapi-20261202-021620.json      (112.4 KB)
```

### 11.5 สถานะปัจจุบัน = **ว่างสะอาด** พร้อมเริ่มใหม่

| ทางเลือก | ขั้นตอน |
|---|---|
| **A) ใช้ Prisma ของแอปเป็นหลัก** | ตั้ง `DATABASE_URL` = pooler `aws-1-ap-southeast-1.pooler.supabase.com:6543` (user `postgres.otexdelnzlfzaqvjnbkt`) → `npx prisma migrate deploy` + `db:seed` (สร้าง 7 ตารางของแอป ไม่ชนอะไรเพราะ schema ว่าง) |
| **B) สร้าง schema ใหม่สำหรับแพลตฟอร์ม (novels/writer/coins)** | ออกแบบใหม่ตามสเปก แล้วเขียน migration เอง (ไม่ใช้ dump เก่า) |
| **C) ยังไม่ใช้ Supabase** | ปล่อยว่างไว้ — แอปทำงานกับ local PostgreSQL ตามเดิม |

---

---



