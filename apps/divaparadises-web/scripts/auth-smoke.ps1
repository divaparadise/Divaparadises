# Auth smoke test — Divaparadises
# ---------------------------------------------------------------------------
# ใช้ตรวจ Login/Register แบบ end-to-end กับเซิร์ฟเวอร์ที่รันอยู่
#   .\scripts\auth-smoke.ps1                              # dev/prod บน port 3000
#   .\scripts\auth-smoke.ps1 -BaseUrl http://localhost:3137
#   .\scripts\auth-smoke.ps1 -SkipRegister                # ไม่สร้าง user ใหม่
#
# ต้องมี curl.exe (มีใน Windows 10+) และเซิร์ฟเวอร์ต้องรันอยู่ก่อน
param(
  [string]$BaseUrl = "http://localhost:3000",
  [string]$Email = "demo@divaparadises.local",
  [string]$Password = "Demo#2026!",
  [string]$DiagnosticsToken = "local-diagnostics",
  [switch]$SkipRegister
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"

$tmp = Join-Path $env:TEMP ("auth-smoke-" + [guid]::NewGuid().ToString("N").Substring(0, 8))
New-Item -ItemType Directory -Force -Path $tmp | Out-Null

$script:results = @()

function Check {
  param([string]$Name, [bool]$Ok, [string]$Detail = "")
  $script:results += [pscustomobject]@{
    Test   = $Name
    Result = $(if ($Ok) { "PASS" } else { "FAIL" })
    Detail = $Detail
  }
}

function Code {
  param([string[]]$CurlArgs, [string]$OutFile = "body.txt")
  $out = Join-Path $tmp $OutFile
  $full = @("-s", "-o", $out, "-w", "%{http_code}", "--max-time", "30") + $CurlArgs
  $status = & curl.exe @full
  $body = ""
  if (Test-Path -LiteralPath $out) { $body = Get-Content -LiteralPath $out -Raw -Encoding UTF8 }
  return @{ Status = [int]$status; Body = $body }
}

# IP สำหรับทดสอบ rate limit — สุ่มต่อการรัน 1 ครั้ง เพื่อไม่ให้ชน bucket ของรอบก่อน
$rlIp = "10." + (Get-Random -Minimum 100 -Maximum 250) + "." + (Get-Random -Minimum 1 -Maximum 250) + "." + (Get-Random -Minimum 1 -Maximum 250)

"=== Auth smoke test : $BaseUrl ==="

# 1) หน้า login / register
$loginPage = Code @("$BaseUrl/login") "login.html"
Check "GET /login = 200" ($loginPage.Status -eq 200) "status=$($loginPage.Status)"
Check "ฟอร์ม login มีช่อง email" ($loginPage.Body -match 'Continue with Email') ""

$registerPage = Code @("$BaseUrl/register") "register.html"
Check "GET /register = 200" ($registerPage.Status -eq 200) "status=$($registerPage.Status)"
Check "ฟอร์ม register มีช่อง displayName" ($registerPage.Body -match 'name="displayName"') ""

# 2) diagnostics
$diag = Code @("-H", "x-diagnostics-token: $DiagnosticsToken", "$BaseUrl/api/auth/diagnostics") "diag.json"
$diagOk = ($diag.Status -eq 200) -and ($diag.Body -match '"success":true')
Check "GET /api/auth/diagnostics" $diagOk "status=$($diag.Status)"
if ($diagOk) {
  $dj = $diag.Body | ConvertFrom-Json
  Check "DB เชื่อมต่อได้" ([bool]$dj.db.connected) ""
  Check "demo member ยืนยันอีเมลแล้ว" ([bool]($dj.db.demoMember.emailVerified)) "status=$($dj.db.demoMember.status)"
}

# 3) login สำเร็จ + cookie
$jar = Join-Path $tmp "jar.txt"
$loginJson = Join-Path $tmp "login.json"
@{ email = $Email; password = $Password } | ConvertTo-Json -Compress | Set-Content -LiteralPath $loginJson -Encoding ascii
$login = Code @("-c", $jar, "-D", (Join-Path $tmp "login.hdr"), "-X", "POST", "$BaseUrl/api/auth/login",
  "-H", "Content-Type: application/json", "-H", "x-forwarded-for: 127.0.0.1",
  "--data-binary", "@$loginJson") "login.out"
Check "POST /api/auth/login = 200" ($login.Status -eq 200) "status=$($login.Status)"

$cookieLine = (Get-Content -LiteralPath (Join-Path $tmp "login.hdr") | Where-Object { $_ -match '^set-cookie:' })
Check "ได้ cookie diva_session" ([bool]($cookieLine -match 'diva_session=')) ""

$secureFlag = [bool]($cookieLine -match ';\s*Secure')
$expectedSecure = $BaseUrl -like "https://*"
Check "flag Secure ตรงกับ protocol" ($secureFlag -eq $expectedSecure) "secure=$secureFlag expected=$expectedSecure"

# 4) ใช้ session
$dash = Code @("-b", $jar, "$BaseUrl/dashboard") "dash.html"
Check "GET /dashboard = 200" ($dash.Status -eq 200) "status=$($dash.Status)"
Check "dashboard แสดง Welcome back" ([bool]($dash.Body -match 'Welcome back')) ""

$profile = Code @("-b", $jar, "$BaseUrl/profile") "profile.html"
Check "GET /profile = 200" ($profile.Status -eq 200) "status=$($profile.Status)"

$apiProfile = Code @("-b", $jar, "$BaseUrl/api/profile") "apiprofile.json"
Check "GET /api/profile = 200" ($apiProfile.Status -eq 200) "status=$($apiProfile.Status)"

# 5) เคสล้มเหลว
$badJson = Join-Path $tmp "bad.json"
@{ email = $Email; password = "wrong-password-xyz" } | ConvertTo-Json -Compress | Set-Content -LiteralPath $badJson -Encoding ascii
$wrong = Code @("-X", "POST", "$BaseUrl/api/auth/login", "-H", "Content-Type: application/json",
  "-H", "x-forwarded-for: 10.11.12.1", "--data-binary", "@$badJson") "wrong.json"
Check "รหัสผ่านผิด = 401" ($wrong.Status -eq 401) "status=$($wrong.Status)"

$noUser = Join-Path $tmp "nouser.json"
@{ email = "nobody-$([guid]::NewGuid().ToString('N').Substring(0,6))@example.com"; password = "whatever123" } |
  ConvertTo-Json -Compress | Set-Content -LiteralPath $noUser -Encoding ascii
$ghost = Code @("-X", "POST", "$BaseUrl/api/auth/login", "-H", "Content-Type: application/json",
  "-H", "x-forwarded-for: 10.11.12.2", "--data-binary", "@$noUser") "ghost.json"
Check "อีเมลไม่มีในระบบ = 401" ($ghost.Status -eq 401) "status=$($ghost.Status)"
Check "ข้อความเดียวกับรหัสผิด (กัน enumeration)" (($ghost.Body -match 'ไม่ถูกต้อง') -and ($wrong.Body -match 'ไม่ถูกต้อง')) ""

$broken = Code @("-X", "POST", "$BaseUrl/api/auth/login", "-H", "Content-Type: application/json",
  "-H", "x-forwarded-for: 10.11.12.3", "--data-binary", "not-json") "broken.json"
Check "body ไม่ใช่ JSON = 400" ($broken.Status -eq 400) "status=$($broken.Status)"

# 6) cookie ปลอม (signature ผิด)
$tampered = Code @("-H", "Cookie: diva_session=abc.def", "$BaseUrl/dashboard") "tampered.html"
Check "cookie ปลอม -> /dashboard 307" ($tampered.Status -eq 307) "status=$($tampered.Status)"

$tamperedApi = Code @("-H", "Cookie: diva_session=abc.def", "$BaseUrl/api/profile") "tampered.json"
Check "cookie ปลอม -> /api/profile 401" ($tamperedApi.Status -eq 401) "status=$($tamperedApi.Status)"

# 7) rate limit
$codes = @()
for ($i = 1; $i -le 6; $i++) {
  $r = Code @("-X", "POST", "$BaseUrl/api/auth/login", "-H", "Content-Type: application/json",
    "-H", "x-forwarded-for: $rlIp", "--data-binary", "@$badJson") "rl.json"
  $codes += $r.Status
}
Check "rate limit: ครั้งที่ 6 ได้ 429" ($codes[-1] -eq 429) "ip=$rlIp statuses=$($codes -join ',')"
Check "rate limit: 5 ครั้งแรกเป็น 401" (($codes[0] -eq 401) -and ($codes[4] -eq 401)) ""

$hdr = Join-Path $tmp "rl.hdr"
& curl.exe -s -o NUL -D $hdr --max-time 30 -X POST "$BaseUrl/api/auth/login" -H "Content-Type: application/json" -H "x-forwarded-for: $rlIp" --data-binary "@$badJson" | Out-Null
$rlHeader = @()
if (Test-Path -LiteralPath $hdr) {
  $rlHeader = Get-Content -LiteralPath $hdr | Where-Object { $_ -match '^retry-after:' }
}
Check "429 มี header Retry-After" ([bool]$rlHeader) "$($rlHeader -join ' ')"

# 8) logout
$logout = Code @("-b", $jar, "-c", $jar, "$BaseUrl/api/auth/logout") "logout.html"
Check "logout = 303" ($logout.Status -eq 303) "status=$($logout.Status)"
$after = Code @("-b", $jar, "$BaseUrl/dashboard") "after.html"
Check "หลัง logout -> /dashboard 307" ($after.Status -eq 307) "status=$($after.Status)"

# 9) register -> verify -> login (ข้ามได้ด้วย -SkipRegister)
$newEmail = ""
if (-not $SkipRegister) {
  $newEmail = "smoke+$([guid]::NewGuid().ToString('N').Substring(0,8))@divaparadises.local"
  $regJson = Join-Path $tmp "reg.json"
  @{ displayName = "Smoke Test"; username = ("smoke_" + [guid]::NewGuid().ToString('N').Substring(0, 8)); email = $newEmail; phoneNumber = "+66812345678"; gender = "UNDISCLOSED"; country = "TH"; password = "Smoke#2026!"; confirmPassword = "Smoke#2026!" } |
    ConvertTo-Json -Compress | Set-Content -LiteralPath $regJson -Encoding ascii

  $reg = Code @("-X", "POST", "$BaseUrl/api/auth/register", "-H", "Content-Type: application/json",
    "-H", "x-forwarded-for: 10.77.77.1", "--data-binary", "@$regJson") "reg.out"
  Check "register = 200" ($reg.Status -eq 200) "status=$($reg.Status) email=$newEmail"

  $url = ""
  if ($reg.Body -match '"verificationUrl":"([^"]+)"') { $url = $Matches[1] }
  Check "ได้ verificationUrl" ([bool]$url) $url

  if ($url) {
    $verify = Code @("$BaseUrl$url") "verify.html"
    Check "เปิดลิงก์ยืนยัน = 200" ($verify.Status -eq 200) "status=$($verify.Status)"

    $loginNew = Join-Path $tmp "loginnew.json"
    @{ email = $newEmail; password = "Smoke#2026!" } |
      ConvertTo-Json -Compress | Set-Content -LiteralPath $loginNew -Encoding ascii
    $jar2 = Join-Path $tmp "jar2.txt"
    $loginAfter = Code @("-c", $jar2, "-X", "POST", "$BaseUrl/api/auth/login", "-H", "Content-Type: application/json",
      "-H", "x-forwarded-for: 10.77.77.2", "--data-binary", "@$loginNew") "loginnew.out"
    Check "login หลังยืนยันอีเมล = 200" ($loginAfter.Status -eq 200) "status=$($loginAfter.Status)"

    $dashNew = Code @("-b", $jar2, "$BaseUrl/dashboard") "dashnew.html"
    Check "user ใหม่เข้า dashboard ได้" ($dashNew.Status -eq 200) "status=$($dashNew.Status)"
  }
}

# สรุปผล
$fails = ($script:results | Where-Object { $_.Result -eq "FAIL" }).Count
$script:results | Format-Table -AutoSize
""
"PASS: $(($script:results | Where-Object { $_.Result -eq 'PASS' }).Count) / $($script:results.Count)  FAIL: $fails"
if ($newEmail) {
  ""
  "user ทดสอบที่สร้างใหม่: $newEmail"
  "ลบด้วย SQL: DELETE FROM members WHERE email ขึ้นต้นด้วย smoke+ และลงท้ายด้วย @divaparadises.local"
}
""
"เก็บกวาดตัวนับ rate limit: npm run db:reset-rate-limits"

Remove-Item -Recurse -Force $tmp -ErrorAction SilentlyContinue

if ($fails -gt 0) { exit 1 } else { exit 0 }
