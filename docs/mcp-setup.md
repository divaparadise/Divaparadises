# MCP Setup — Supabase (Divaparadises)

> ตั้งค่าเมื่อ **2026-12-02** · ไฟล์ config: `.vscode/mcp.json` · project ref: `otexdelnzlfzaqvjnbkt`

---

## 1) สิ่งที่ตั้งค่าไว้

```json
{
  "servers": {
    "supabase": {
      "type": "http",
      "url": "https://mcp.supabase.com/mcp?project_ref=otexdelnzlfzaqvjnbkt&features=docs%2Caccount%2Cdatabase%2Cdebugging%2Cdevelopment%2Cfunctions%2Cbranching%2Cfeedback%2Cnotebooks%2Cstorage"
    }
  }
}
```

ไฟล์นี้เป็น **workspace-level** → เปิดโฟลเดอร์ `E:\Divaparadises` ใน VS Code แล้วจะเห็น MCP server ชื่อ `supabase`

**ตรวจแล้ว:** `JSON OK` · endpoint `https://mcp.supabase.com/mcp?project_ref=…` ตอบ
`401 Unauthorized` + `www-authenticate: Bearer resource_metadata=…` = ต้องล็อกอินผ่าน OAuth (พฤติกรรมปกติ ไม่ใช่ error)

---

## 2) วิธีเปิดใช้งานใน VS Code

1. เปิด Command Palette (`Ctrl+Shift+P`) → พิมพ์ **MCP: List Servers**
2. เลือก **supabase** → **Start Server** (หรือ Reload Window)
3. จะมีหน้าต่างขอ **Authenticate** → ล็อกอิน Supabase (บัญชีเจ้าของ org `divaparadises`)
4. เสร็จแล้วผู้ช่วย AI จะเห็น tools ของ Supabase (list tables, run SQL, จัดการ storage ฯลฯ)

> ถ้าไม่ขึ้นป้ายให้ auth: ปิด-เปิด VS Code ใหม่ หรือดู log ที่ `Output → MCP supabase`

---

## 3) ปลอดภัยไว้ก่อน (แนะนำสำหรับโปรเจกต์นี้)

- MCP นี้ให้สิทธิ์ **อ่าน/เขียนฐานข้อมูล** ตามบัญชีที่ล็อกอิน
- ถ้าต้องการโหมดอ่านอย่างเดียว ให้เติม `&read_only=true` ท้าย URL:

```text
https://mcp.supabase.com/mcp?project_ref=otexdelnzlfzaqvjnbkt&read_only=true
```

- อย่า commit token/credential ลงไฟล์นี้ (MCP เก็บ session ไว้ในเครื่องเอง)
- โปรเจกต์ใหม่/เปลี่ยน ref → แก้ค่า `project_ref` ใน `.vscode/mcp.json`

---

## 4) สถานะฐานข้อมูลของโปรเจกต์ (ณ วันที่ตั้งค่า)

| รายการ | ค่า |
|---|---|
| project ref | `otexdelnzlfzaqvjnbkt` |
| region | ap-southeast-1 (Singapore) |
| schema `public` | **ว่าง** (ล้างเมื่อ 2026-12-01 หลังย้ายจากโปรเจกต์เก่า) |
| แอปเว็บ | ยังใช้ **local PostgreSQL + Prisma** (`apps/divaparadises-web/.env`) |

> ⚠️ อย่าใช้ MCP สั่งสร้างตารางที่ชนกับ Prisma (เช่น `profiles`, `roles`) ก่อนตัดสินใจว่าจะย้าย DB ไป Supabase จริงหรือไม่ — ดูเหตุผลใน `docs/supabase-audit.md` หัวข้อ 11

---

## 5) Agent Skills — ✅ ติดตั้งแล้ว (2026-12-02)

```powershell
cd E:\Divaparadises
npx skills add supabase/agent-skills --skill '*' --agent cline --copy -y
```

**ติดตั้ง 2 skills** (จาก `supabase/agent-skills` commit `c9be0e9`)

| Skill | ใช้เมื่อ |
|---|---|
| **supabase** (v0.1.2) | งานที่เกี่ยวกับ Supabase ทุกชนิด — Database/Auth/Storage/Realtime/Edge Functions, `supabase-js`/`@supabase/ssr`,  проблемы login/session/RLS, CLI/MCP, migration, debugging |
| **supabase-postgres-best-practices** (v1.1.1) | ก่อนเขียน/แก้ SQL หรือ schema — ออกแบบตาราง, เลือกชนิดข้อมูล, index, RLS, trigger, function, EXPLAIN/ช้า, lock, connection pool |

**ไฟล์ที่เพิ่ม**

```text
.agents/skills/
├── supabase/
│   ├── SKILL.md                     (14.1 KB)
│   ├── CHANGELOG.md                 (8.2 KB)
│   ├── assets/feedback-issue-template.md
│   └── references/skill-feedback.md
└── supabase-postgres-best-practices/
    ├── SKILL.md                     (3.2 KB)
    ├── CHANGELOG.md                 (5.6 KB)
    └── references/*.md              (35 ไฟล์ — query/index/lock/schema/security/conn …)
skills-lock.json                     (727 B — pin commit + hash)
```

**คำสั่งที่ใช้ดูแลต่อ**

```powershell
npx skills list                      # ดู skill ที่ติดตั้ง + agent ที่ผูกไว้
npx skills update                    # อัปเดตเป็นเวอร์ชันล่าสุด
npx skills remove supabase           # ลบเฉพาะ skill
```

> - ติดตั้งแบบ `--copy` (ไม่ใช้ symlink) → ปลอดภัยบน Windows ไม่ต้องสิทธิ์ admin
> - ผูกกับ agent: **Cline** (และ agent อื่นที่ตรวจพบ: Codex, Cursor, Gemini CLI …)
> - ไฟล์ทั้งหมดเป็น Markdown ที่ `.agents/skills` (root) → **ไม่กระทบ** build/lint ของแอป (ยืนยันแล้ว: `lint 0` · `build Compiled successfully`)
> - skills รันด้วยสิทธิ์เต็มของ agent — ควรอ่านก่อนใช้ (โดยเฉพาะคำสั่งที่เขียน DB)

---

## 6) `@supabase/server` — ติดตั้ง + เชื่อมต่อแล้ว (2026-12-02)

### 6.1 Dependencies

```powershell
cd E:\Divaparadises\apps\divaparadises-web
npm install --save-exact @supabase/server@1.10.0 @supabase/supabase-js@2.120.0
```

| Package | Version | หมายเหตุ |
|---|---|---|
| `@supabase/server` | **1.10.0** | server utilities (auth modes, context injection) — deps: `jose@6.2.19`, `@supabase/middleware@1.0.0` |
| `@supabase/supabase-js` | **2.120.0** | peer ที่จำเป็น (typeof client) |
| framework peers (`hono`, `elysia`, `h3`, `@nestjs/common`, `pg`) | — | **optional ทั้งหมด** → ไม่ได้ติดตั้ง (ไม่บวม) |

### 6.2 Environment variables (มีอยู่แล้วใน `apps/divaparadises-web/.env`)

| Key | ค่า | สถานะ |
|---|---|---|
| `SUPABASE_URL` | `https://otexdelnzlfzaqvjnbkt.supabase.co` | ✅ ตรงกับ `.env.local` |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_mU7sb…` | ✅ |
| `SUPABASE_SECRET_KEY` | `sb_secret_7dB6v…` | ✅ (**ความลับ — ฝั่ง server เท่านั้น**) |
| `SUPABASE_JWKS_URL` | `…/auth/v1/.well-known/jwks.json` | ✅ |

> แพ็กเกจอ่าน env เองอัตโนมัติ รองรับทั้งแบบเดี่ยว (`…_KEY`) และแบบหลายคีย์ (`…_KEYS` = JSON)
> ⚠️ skill แนะนำ **ห้ามใช้คีย์ legacy** (`SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY`) — ใช้ชุดใหม่ `sb_publishable_` / `sb_secret_` เท่านั้น

### 6.3 Helper ที่เพิ่มให้ใช้ได้ทันที

`apps/divaparadises-web/src/lib/supabase/server.ts`

```ts
import { getSupabaseAdmin, getSupabaseServerClient, isSupabaseConfigured } from "@/lib/supabase/server";

getSupabaseAdmin();        // createAdminClient()      → secret key (ข้าม RLS)
getSupabaseServerClient(); // createContextClient()    → publishable key (RLS มีผล)
isSupabaseConfigured();    // เช็ค env โดยไม่เปิดเผยค่า
```

### 6.4 ตรวจการเชื่อมต่อจริง (read-only)

```powershell
npm run supabase:check
```

ผลรันจริง:

```text
SUPABASE_URL          : https://otexdelnzlfzaqvjnbkt.supabase.co
publishable key       : set
secret key            : set
SUPABASE_JWKS_URL     : set
storage.listBuckets  : OK
buckets              : (none)
auth/v1/health       : 200
```

### 6.5 Diagnostics endpoint

`GET /api/auth/diagnostics` เพิ่มส่วน `supabase`:

```json
"supabase": { "configured": true, "adminClientReady": true, "url": "https://otex…supabase.co", "hasJwksUrl": true, "error": null }
```

### 6.6 Skill

```powershell
npx skills add supabase/server --agent cline --copy -y
```

→ ติดตั้ง **`supabase-server`** ที่ `.agents/skills/supabase-server` (รวมเป็น **3 skills**: `supabase`, `supabase-postgres-best-practices`, `supabase-server`)

> ⚠️ **ข้อควรรู้:** แอปนี้ยังใช้ **session ของตัวเอง** (HMAC cookie + Prisma/local PostgreSQL)
> helper นี้เป็น "ทางเชื่อม" ไว้ใช้กับ Supabase (Storage/Auth/ตารางฝั่ง Supabase) — **ยังไม่เปลี่ยน auth flow ของเว็บ**
> ถ้าจะย้ายไปใช้ Supabase Auth จริง ต้องทำเป็น phase แยก (ย้าย login/register/session ทั้งชุด)

