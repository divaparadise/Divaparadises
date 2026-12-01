# Prisma ORM Setup — Divaparadises

> ติดตั้งเมื่อ **2026-12-01** · Prisma **7.10.1** · PostgreSQL **18.4** (local)
> ขอบเขตงาน: ติดตั้ง + ตั้งค่า + ตรวจการเชื่อมต่อเท่านั้น — **ยังไม่สร้าง model**

---

## 1) สรุป

| รายการ | ค่า |
|---|---|
| Prisma CLI | **7.10.1** (devDependency) — *ไม่ใช้ `latest` เพราะตอนนี้ `latest` = `8.0.0-rc.36` (RC)* |
| Prisma Client | **7.10.1** |
| Driver adapter | `@prisma/adapter-pg` **7.10.1** + `pg` **8.23.1** (Prisma 7 ไม่มี Rust engine แล้ว ต้องใช้ adapter) |
| dotenv | **18.0.10** (Prisma 7 ไม่ auto-load `.env`) |
| Schema | `apps/divaparadises-web/prisma/schema.prisma` |
| Config | `apps/divaparadises-web/prisma7.config.ts` |
| Env | `apps/divaparadises-web/.env` → `DATABASE_URL` |
| Database | `divaparadises_db` @ `localhost:5432` (user `divaparadises_admin`) |
| Client output | `apps/divaparadises-web/src/generated/prisma` (gitignored + eslint-ignored) |
| Models | **ยังไม่มี** (ตามสเปก) |

---

## 2) Dependencies installed

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web
npm install -D prisma@7.10.1          # Prisma CLI
npm install @prisma/client@7.10.1     # Prisma Client
npm install -D dotenv                 # ให้ prisma7.config.ts โหลด .env ได้
npm install @prisma/adapter-pg pg     # driver adapter (จำเป็นใน Prisma 7)
```

| Package | Version | Type | ใช้ทำอะไร |
|---|---|---|---|
| `prisma` | 7.10.1 | dev | CLI: `validate`, `generate`, `migrate`, `db execute`, `studio` |
| `@prisma/client` | 7.10.1 | prod | runtime client (สร้างจาก generator) |
| `@prisma/adapter-pg` | 7.10.1 | prod | แปลง Prisma → `pg` driver (Prisma 7 เป็น Rust-free) |
| `pg` | 8.23.1 | prod | PostgreSQL driver |
| `dotenv` | 18.0.10 | dev | โหลด `.env` ให้ `prisma7.config.ts` |

> ทุกเวอร์ชันถูก **pin แบบ exact** (ไม่มี `^`) ตามสไตล์เดิมของโปรเจกต์

---

## 3) Prisma configuration

### 3.1 `prisma/schema.prisma`

```prisma
generator client {
  provider = "prisma-client"          // generator รุ่นใหม่ของ Prisma 7
  output   = "../src/generated/prisma"
}

datasource db {
  provider = "postgresql"             // ไม่ต้องใส่ url — Prisma 7 อ่านจาก prisma7.config.ts
}

// Models: (ยังไม่มี) — ตามสเปก "Do not create models yet"
```

### 3.2 `prisma7.config.ts`

```ts
import "dotenv/config";               // จำเป็น! Prisma 7 ไม่ auto-load .env
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env["DATABASE_URL"] },
});
```

### 3.3 `apps/divaparadises-web/.env`

```dotenv
DATABASE_URL="postgresql://divaparadises_admin:<APP_PASSWORD>@localhost:5432/divaparadises_db?schema=public"
```

- รหัสผ่านจริงอยู่ใน `E:\Divaparadises\database\postgres-credentials.txt` (ไม่เขียนลงเอกสาร)
- `.env` ถูก ignore ด้วย `.gitignore` ของ app (`.env*`) และตั้ง ACL จำกัดเฉพาะ user
- Next.js ก็โหลด `.env` นี้ตอน runtime ด้วย (base layer)

### 3.4 Client singleton (เตรียมไว้ใช้งานจริง)

`apps/divaparadises-web/src/lib/prisma.ts`

```ts
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
export const prisma = globalThis.prisma ?? new PrismaClient({ adapter });
```

### 3.5 npm scripts ที่เพิ่ม

| Script | คำสั่ง |
|---|---|
| `npm run db:validate` | `prisma validate` |
| `npm run db:generate` | `prisma generate` |
| `npm run db:status` | `prisma migrate status` |
| `npm run db:migrate` | `prisma migrate dev` |
| `npm run db:push` | `prisma db push` |
| `npm run db:studio` | `prisma studio` |

---

## 4) Connection verification (ผลรันจริง)

### 4.1 Schema ถูกต้อง

```powershell
npm run db:validate
# Loaded Prisma config from prisma7.config.ts.
# Prisma schema loaded from prisma\schema.prisma.
# The schema at prisma\schema.prisma is valid 🚀      (exit 0)
```

### 4.2 Prisma Client ถูก generate

```powershell
npm run db:generate
# ✔ Generated Prisma Client (7.10.1) to .\src\generated\prisma in 23ms   (exit 0)
```

### 4.3 เชื่อมต่อฐานข้อมูลได้ (CLI)

```powershell
npm run db:status
# Datasource "db": PostgreSQL database "divaparadises_db", schema "public" at "localhost:5432"
# No migration found in prisma/migrations
# The current database is not managed by Prisma Migrate.        (exit 1 = ปกติ เพราะยังไม่มี migration)
```

```powershell
'SELECT current_database() AS db, current_user AS usr, version();' | npx prisma db execute --stdin
# Script executed successfully.                                 (exit 0)
```

### 4.4 เชื่อมต่อผ่าน **Prisma Client + adapter** ใน runtime จริง (Next.js)

สร้าง route ชั่วคราว `GET /api/db-check` ที่เรียก `prisma.$queryRaw` แล้วรัน `next start`:

```json
{
  "version": "PostgreSQL 18.4 on x86_64-windows, compiled by msvc-19.44.35226, 64-bit",
  "db": "divaparadises_db",
  "user": "divaparadises_admin",
  "port": 5432
}
```

→ HTTP **200** และค่าที่ได้ตรงกับฐานข้อมูลที่สร้างไว้ทุกช่อง
(ลบ route ชั่วคราวทิ้งแล้วหลังตรวจเสร็จ — ไม่มี endpoint ค้างในโปรเจกต์)

### 4.5 สภาพแวดล้อมยังผ่านครบ

```powershell
npm run lint      # exit 0
npx tsc --noEmit  # OK
npm run build     # Compiled successfully (ไม่มี warning)
```

---

## 5) หมายเหตุสำคัญ (Prisma 7 ต่างจาก 5/6)

| เรื่อง | Prisma 7 |
|---|---|
| `.env` | **ไม่โหลดอัตโนมัติ** → ต้อง `import "dotenv/config"` ใน `prisma7.config.ts` |
| config file | `prisma7.config.ts` (แทนการฝัง `url` ใน `datasource`) |
| generator | `prisma-client` (ไม่ใช่ `prisma-client-js`) + ต้องระบุ `output` |
| engine | **Rust-free** → runtime ต้องส่ง driver adapter (`@prisma/adapter-pg`) |
| `prisma init` | ติดตั้ง "agent skills" ให้อัตโนมัติ (`.agents/`, `.claude/`, `.windsurf/`, `skills-lock.json`) — **ลบทิ้งแล้ว** เพราะไม่จำเป็นกับโปรเจกต์นี้ |
| `db execute` | ไม่รับ `--schema` แล้ว (อ่านจาก config) |
| `latest` บน npm | ชี้ไป `8.0.0-rc.36` (RC) → เลือกใช้ `7.10.1` (tag `prev`) แทน |

**npm audit:** มี 3 high severity จาก `effect <= 3.22.0` (ReDoS) ซึ่งเป็น transitive dependency ของ **`@prisma/config` ← `prisma` CLI (dev-only)**
- ไม่กระทบ runtime ของแอป (ไม่ได้ถูก bundle ขึ้น production)
- `npm audit fix --force` จะ **ดาวน์เกรด Prisma ถึง 6.12.0** (breaking) → **ไม่แนะนำ**
- ทางเลือกถ้าต้องการ zero vuln: รอ Prisma อัปเดต `effect` เป็น `>= 3.22.1` แล้วอัปเดต `prisma` ตาม

---

## 6) ขั้นตอนถัดไป (เมื่อพร้อมสร้าง model)

```powershell
Set-Location E:\Divaparadises\apps\divaparadises-web

# 1) เพิ่ม model ใน prisma/schema.prisma
# 2) สร้าง migration + apply
npm run db:migrate -- --name init
# 3) generate client ใหม่
npm run db:generate
# 4) เปิดดูข้อมูล
npm run db:studio
```

> **ยังไม่ได้ทำในรอบนี้:** ไม่มี model, ไม่มี migration, ไม่มี `prisma/migrations/`, ไม่ได้ `db push`

---

## 7) Role model + migration + seed (อัปเดต 2026-12-01)

### 7.1 Model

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

| Field | DB column | Type | หมายเหตุ |
|---|---|---|---|
| `id` | `id` | `uuid` (PK) | Prisma สร้างค่าให้ (`uuid()`) |
| `name` | `name` | `text` (UNIQUE) | natural key — ใช้ upsert ใน seed |
| `description` | `description` | `text` (nullable) | คำอธิบายบทบาท |
| `createdAt` | `created_at` | `timestamp(3)` | default `CURRENT_TIMESTAMP` |
| `updatedAt` | `updated_at` | `timestamp(3)` | Prisma จัดการอัตโนมัติ |

### 7.2 Migration

```powershell
npx prisma migrate dev --name add_role_model
# Applying migration `20261201152827_add_role_model`
# Your database is now in sync with your schema.
```

ไฟล์: `prisma/migrations/20261201152827_add_role_model/migration.sql`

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

### 7.3 Seed

ตั้งค่าใน `prisma7.config.ts`:

```ts
migrations: {
  path: "prisma/migrations",
  seed: "tsx prisma/seed.ts",     // ต้องมี devDependency `tsx`
}
```

`prisma/seed.ts` — upsert ตาม `name` (รันซ้ำได้ ไม่เกิดข้อมูลซ้ำ):

```ts
const ROLES = [
  { name: "ADMIN", description: "ผู้ดูแลระบบ — สิทธิ์เต็มทุกส่วน" },
  { name: "MODERATOR", description: "ผู้ดูแลเนื้อหา — ตรวจสอบ/จัดการคอนเทนต์" },
  { name: "MEMBER", description: "สมาชิกทั่วไป — อ่าน/ฟัง/คอมเมนต์" },
] as const;

for (const role of ROLES) {
  await prisma.role.upsert({
    where: { name: role.name },
    update: { description: role.description },
    create: { name: role.name, description: role.description },
  });
}
```

```powershell
npm run db:seed      # หรือ npx prisma db seed
```

ผลลัพธ์:

```text
✔ ADMIN  (c5be259a-84ce-4992-bfa2-6240cb522429)
✔ MODERATOR  (63bf0656-ce79-4b36-bbc9-37093c417523)
✔ MEMBER  (3fa0609f-9a0a-40c1-b946-d5dc19e7a0c7)
Total roles: 3
```

### 7.4 ตรวจสอบ

```powershell
# ต้องเห็นแค่ _prisma_migrations กับ roles
psql -h localhost -U divaparadises_admin -d divaparadises_db -c "\dt"
psql -h localhost -U divaparadises_admin -d divaparadises_db -c "SELECT name, created_at FROM roles ORDER BY name;"
```

> ⚠️ **สำคัญ:** หลังแก้ `schema.prisma` ต้อง `npx prisma generate` ก่อนใช้ Prisma Client/seed — ไม่งั้นจะเจอ `Cannot read properties of undefined (reading 'upsert')` เพราะ client ยังไม่มี model ใหม่


