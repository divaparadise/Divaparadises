# Local PostgreSQL — Divaparadises

> ติดตั้งเมื่อ **2026-12-01** · PostgreSQL **18.4** (portable binaries) · Windows
> ไฟล์นี้เป็นคู่มือติดตั้ง/ตรวจสอบ/เชื่อมต่อ สำหรับเครื่อง dev local เท่านั้น

---

## 1) สรุปสภาพแวดล้อมที่ติดตั้งจริง

| รายการ | ค่า |
|---|---|
| เวอร์ชัน | PostgreSQL 18.4 (x86_64-windows, compiled by msvc-19.44, 64-bit) |
| โหมดติดตั้ง | portable binaries (zip) — **ไม่ต้องสิทธิ์ Administrator**, ไม่ได้ลงเป็น Windows service |
| Binaries (`bin`, `lib`, `share`) | `E:\Divaparadises\database\PostgreSQL\pgsql` |
| Data directory (cluster) | `E:\Divaparadises\database\PostgreSQL\data` |
| Logs | `E:\Divaparadises\database\PostgreSQL\logs` |
| Host / Port | `localhost` / `5432` |
| Database | `divaparadises_db` (owner `divaparadises_admin`, `UTF8`, `template0`, locale `C`) |
| App user | `divaparadises_admin` — `LOGIN` + `CREATEDB`, **ไม่ใช่ superuser** |
| Superuser | `postgres` (ใช้เฉพาะงาน admin: create role/db, backup) |
| Auth | `scram-sha-256` ทั้ง local และ host (md5 ปิด) |
| Timezone ของ cluster | `Asia/Bangkok` |
| Credentials | `E:\Divaparadises\database\postgres-credentials.txt` (ACL จำกัดเฉพาะ user, ถูก ignore ด้วย `.gitignore` `database/*`) |

> ❗ ไม่ได้ติดตั้ง **Prisma** ตามสเปก — เอกสารนี้ครอบคลุมเฉพาะ PostgreSQL

---

## 2) ทำไมเลือก "portable binaries"

- เครื่องนี้ **ไม่มีสิทธิ์ Administrator** → ตัวติดตั้ง EDB/Chocolatey ที่ลงเป็น Windows service จะล้มเหลว
- `winget` ในเครื่องใช้งานไม่ได้ (`winget --version` = `0.0.0.0`)
- ต้องกำหนด **data path เอง** (`E:\Divaparadises\database\PostgreSQL`) ซึ่งทำได้ตรงไปตรงมาที่สุดด้วย `initdb`

ข้อแลกเปลี่ยน: ไม่มี service → **หลังรีบูตต้อง start เอง** (มีสคริปต์ให้) หรือจะ `pg_ctl register` เป็น service ภายหลังด้วยสิทธิ์ admin (ดูหัวข้อ 8)

---

## 3) Installation guide (ทำซ้ำได้ทุกเครื่อง)

### 3.1 ดาวน์โหลดและวาง binaries

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'
New-Item -ItemType Directory -Force -Path $B, "$B\logs", "$B\_install" | Out-Null

$url  = 'https://get.enterprisedb.com/postgresql/postgresql-18.4-1-windows-x64-binaries.zip'
$zip  = "$B\_install\pg18-binaries.zip"
curl.exe -L --retry 3 -o $zip $url          # ~322 MB

Add-Type -AssemblyName System.IO.Compression.FileSystem
[System.IO.Compression.ZipFile]::ExtractToDirectory($zip, "$B\_install\x")
Move-Item "$B\_install\x\pgsql" "$B\pgsql"   # ได้ $B\pgsql\bin\*.exe
Remove-Item "$B\_install" -Recurse -Force
```

### 3.2 สร้าง cluster ด้วย `initdb`

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'

# สร้างรหัสผ่าน superuser (32 ตัวอักษร, URL-safe) แล้วเก็บลงไฟล์ชั่วคราว
$charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789-_'
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$pw = -join ($bytes | ForEach-Object { $charset[$_ % $charset.Length] })
$pw | Set-Content "$B\pw.txt" -NoNewline -Encoding ASCII

& "$B\pgsql\bin\initdb.exe" -D "$B\data" -U postgres --pwfile="$B\pw.txt" `
    -E UTF8 --locale=C --auth-host=scram-sha-256 --auth-local=scram-sha-256

Remove-Item "$B\pw.txt"
```

### 3.3 ตั้งค่า `postgresql.conf`

เพิ่มต่อท้ายไฟล์ `$B\data\postgresql.conf` (ค่าที่อยู่ล่างสุดจะมีผล):

```conf
listen_addresses = 'localhost'
port = 5432
logging_collector = on
log_directory = 'E:/Divaparadises/database/PostgreSQL/logs'
log_filename = 'postgresql-%Y-%m-%d.log'
log_rotation_age = 1d
log_line_prefix = '%m [%p] %q%u@%d '
```

> ⚠️ ใช้ **forward slash** หรือ absolute path — ถ้าเขียน `'..\logs'` PostgreSQL จะตีความ `\l` เป็น escape และสร้างโฟลเดอร์ชื่อ `..logs` ใน data dir

`$B\data\pg_hba.conf` (ค่าเริ่มต้นจาก `initdb` เพียงพอแล้วสำหรับ local dev):

```conf
host  all  all  127.0.0.1/32  scram-sha-256
host  all  all  ::1/128       scram-sha-256
```

### 3.4 เริ่ม server

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'
& "$B\pgsql\bin\pg_ctl.exe" -D "$B\data" -l "$B\logs\pg_ctl.log" -w -t 60 start
# หรือดับเบิลคลิก / รันสคริปต์
cmd /c "$B\start-postgres.cmd"
```

### 3.5 สร้าง user และ database

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'
$psql = "$B\pgsql\bin\psql.exe"

# รหัสผ่านของ app user (แยกจาก superuser)
$charset = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789-_'
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$appPw = -join ($bytes | ForEach-Object { $charset[$_ % $charset.Length] })

$env:PGPASSWORD = '<SUPERUSER_PASSWORD>'
& $psql -h localhost -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1 `
  -c "CREATE ROLE divaparadises_admin LOGIN PASSWORD '$appPw' CREATEDB NOSUPERUSER NOCREATEROLE NOREPLICATION;"

& $psql -h localhost -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1 `
  -c "CREATE DATABASE divaparadises_db WITH OWNER = divaparadises_admin ENCODING = 'UTF8' TEMPLATE = template0;"

Remove-Item Env:\PGPASSWORD
```

> `CREATEDB` จำเป็นเพราะ Prisma (อนาคต) ต้องสร้าง shadow database ตอน migrate — แต่ role นี้ **ไม่ใช่ superuser**

---

## 4) Verification commands

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'
$psql = "$B\pgsql\bin\psql.exe"

# 1) เวอร์ชันของ binaries
& $psql --version
# PostgreSQL (PostgreSQL) 18.4

# 2) สถานะ server (PID)
cmd /c "$B\status-postgres.cmd"
# pg_ctl: server is running (PID: xxxx)

# 3) พอร์ตเปิดอยู่จริง
Test-NetConnection localhost -Port 5432

# 4) server version จากในฐานข้อมูล (ต้องใส่รหัส superuser)
$env:PGPASSWORD = '<SUPERUSER_PASSWORD>'
& $psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT version();"

# 5) ฐานข้อมูลทั้งหมด
& $psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT datname FROM pg_database WHERE datistemplate = false ORDER BY 1;"
#  divaparadises_db
#  postgres

# 6) users และสิทธิ์
& $psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT rolname, rolsuper, rolcreatedb, rolcanlogin FROM pg_roles WHERE rolname IN ('postgres','divaparadises_admin');"

# 7) การเข้ารหัสรหัสผ่าน
& $psql -h localhost -p 5432 -U postgres -d postgres -c "SHOW password_encryption;"
#  scram-sha-256

# 8) owner / encoding ของฐานข้อมูล
& $psql -h localhost -p 5432 -U postgres -d postgres -c "SELECT d.datname, pg_get_userbyid(d.datdba) AS owner, pg_encoding_to_char(d.encoding) AS encoding FROM pg_database d WHERE d.datname = 'divaparadises_db';"

Remove-Item Env:\PGPASSWORD
```

**ทดสอบสิทธิ์ของ app user (read/write)**

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'
$env:PGPASSWORD = '<APP_PASSWORD>'
& "$B\pgsql\bin\psql.exe" -h localhost -p 5432 -U divaparadises_admin -d divaparadises_db -v ON_ERROR_STOP=1 `
  -c "CREATE TABLE IF NOT EXISTS _smoke_check (id serial PRIMARY KEY, note text); INSERT INTO _smoke_check (note) VALUES ('ok'); SELECT count(*) FROM _smoke_check; DROP TABLE _smoke_check;"
Remove-Item Env:\PGPASSWORD
```

---

## 5) Connection commands

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'

# A) เปิด psql ในชื่อ app user (จะถามรหัสผ่าน)
cmd /c "$B\psql.cmd"

# B) ระบุรหัสผ่านผ่าน env (ไม่ต้องพิมพ์ซ้ำ)
$env:PGPASSWORD = '<APP_PASSWORD>'
& "$B\pgsql\bin\psql.exe" -h localhost -p 5432 -U divaparadises_admin -d divaparadises_db

# C) ใช้ superuser (งาน admin)
$env:PGPASSWORD = '<SUPERUSER_PASSWORD>'
& "$B\pgsql\bin\psql.exe" -h localhost -p 5432 -U postgres -d postgres

# D) ใช้ PATH ชั่วคราวในเซสชันนี้ (พิมพ์ psql ได้เลย)
$env:PATH = "$B\pgsql\bin;$env:PATH"
psql -h localhost -U divaparadises_admin -d divaparadises_db
```

**Connection URL** (สำหรับ driver/ORM ในอนาคต — รอบนี้ยังไม่ติดตั้ง Prisma)

```text
postgresql://divaparadises_admin:<APP_PASSWORD>@localhost:5432/divaparadises_db?schema=public
```

**สคริปต์ที่ให้มา** (`E:\Divaparadises\database\PostgreSQL\`)

| ไฟล์ | คำสั่งภายใน |
|---|---|
| `start-postgres.cmd` | `pg_ctl -D data -l logs\pg_ctl.log -w -t 60 start` |
| `stop-postgres.cmd` | `pg_ctl -D data -m fast -w -t 60 stop` |
| `status-postgres.cmd` | `pg_ctl -D data status` |
| `psql.cmd` | `psql -h localhost -p 5432 -U divaparadises_admin -d divaparadises_db` |

---

## 6) Backup / restore (สำรองไว้ใช้ภายหลัง)

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'
$env:PGPASSWORD = '<APP_PASSWORD>'

# backup (custom format)
& "$B\pgsql\bin\pg_dump.exe" -h localhost -U divaparadises_admin -Fc -d divaparadises_db `
  -f "E:\Divaparadises\backups\divaparadises_db_$(Get-Date -Format yyyyMMdd_HHmm).dump"

# restore
& "$B\pgsql\bin\pg_restore.exe" -h localhost -U divaparadises_admin -d divaparadises_db --clean --if-exists `
  "E:\Divaparadises\backups\<file>.dump"

Remove-Item Env:\PGPASSWORD
```

---

## 7) Troubleshooting

| อาการ | สาเหตุ / วิธีแก้ |
|---|---|
| `pg_ctl: no server running` | ยังไม่ start → `start-postgres.cmd` |
| `could not connect to server: Connection refused` | server ยังไม่ขึ้น หรือ port ไม่ใช่ 5432 → ดู `logs\postgresql-*.log` |
| `password authentication failed` | ใช้รหัสผิดชุด (superuser vs app user) → ดู `database/postgres-credentials.txt` |
| `FATAL: database "divaparadises_db" does not exist` | ต่อผิดชื่อ DB หรือ cluster ถูก initdb ใหม่ → ตรวจ `SELECT datname FROM pg_database;` |
| log ไม่ขึ้นใน `logs\` | `log_directory` ผิด (escape `\`) → ใช้ absolute path แบบ forward slash |
| port 5432 ถูกใช้อยู่ | `Get-NetTCPConnection -LocalPort 5432` แล้วเปลี่ยน `port` ใน `postgresql.conf` + reload |

ดู log ล่าสุด:

```powershell
Get-ChildItem 'E:\Divaparadises\database\PostgreSQL\logs' -Filter '*.log' |
  Sort-Object LastWriteTime -Descending | Select-Object -First 1 |
  Get-Content -Tail 40
```

---

## 8) (ทางเลือก) ลงเป็น Windows service — ต้องใช้สิทธิ์ Administrator

```powershell
# เปิด PowerShell แบบ Run as administrator
$B = 'E:\Divaparadises\database\PostgreSQL'
& "$B\pgsql\bin\pg_ctl.exe" register -N postgresql-divaparadises -D "$B\data" `
  -S auto -w -l "$B\logs\service.log"

Start-Service postgresql-divaparadises
# ถอน service: & "$B\pgsql\bin\pg_ctl.exe" unregister -N postgresql-divaparadises
```

> เมื่อเป็น service แล้ว **ไม่ต้อง** รัน `start-postgres.cmd` อีก (แต่ห้าม start ซ้ำตอน service ทำงานอยู่)

---

## 9) ถอนการติดตั้ง (ถ้าต้องเริ่มใหม่)

```powershell
$B = 'E:\Divaparadises\database\PostgreSQL'
cmd /c "$B\stop-postgres.cmd"                 # หยุดก่อนเสมอ
Remove-Item "$B\data" -Recurse -Force         # ลบ cluster (ข้อมูลหายทั้งหมด)
Remove-Item "$B\pgsql" -Recurse -Force        # ลบ binaries
```

> ถ้าต้องการเก็บข้อมูลไว้ก่อนลบ → ทำ backup ตามหัวข้อ 6 ก่อน

