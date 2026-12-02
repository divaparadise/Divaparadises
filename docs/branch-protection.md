# Branch protection ที่ `main`

ต้องการให้ **CI ผ่านก่อน merge** ทุก PR ที่เข้ามาหา `main`

## สถานะปัจจุบัน

- ✅ **เปิดใช้งานแล้ว** (ตั้งค่าผ่าน GitHub API เมื่อ 2026-12-02)
- รีโปเปลี่ยนเป็น **public** แล้ว จึงใช้ branch protection ได้ทันทีในแผน Free
- ค่าที่ตั้งไว้จริง:
  - Required status checks: `verify`, `prisma` (ตรงกับชื่อ job ใน `ci.yml`)
  - Require branches to be up to date before merging: เปิด (`strict: true`)
  - Require conversation resolution before merging: เปิด
  - Allow force pushes / deletions: ปิด
  - Enforce admins: ปิด (เผื่อกรณีฉุกเฉิน)
  - Required approving reviews: 0 (ยังไม่บังคับ review)

ตรวจสอบสถานะได้ด้วยคำสั่ง:

```bash
gh api repos/divaparadise/Divaparadises/branches/main/protection
```

> ถ้าย้ายรีโปกลับเป็น private ในอนาคต branch protection จะหายไป (ต้องใช้ GitHub Pro) — ให้กลับไปใช้ soft gate ท้ายเอกสารแทน

## ค่าที่ต้องตั้ง (สำหรับ `main`)

| รายการ | ค่า |
|---|---|
| Require a pull request before merging | เปิด |
| Required status checks | `verify` และ `prisma` |
| Require branches to be up to date before merging | เปิด (`strict: true`) |
| Require conversation resolution before merging | เปิด |
| Allow force pushes | ปิด |
| Allow deletions | ปิด |
| Enforce admins | ปิด (เผื่อกรณีฉุกเฉิน) — เปลี่ยนเป็นเปิดได้เมื่อมั่นใจ |

## วิธีตั้งค่า

### แบบที่ 1 — ผ่าน GitHub UI
1. เปิด `https://github.com/divaparadise/Divaparadises/settings/branches`
2. กด **Add branch protection rule**
3. Branch name pattern: `main`
4. ติ๊ก **Require a pull request before merging**
5. ติ๊ก **Require status checks to pass before merging** แล้วเลือก `verify` + `prisma`
6. ติ๊ก **Require branches to be up to date before merging**
7. ติ๊ก **Require conversation resolution before merging**
8. ปิด **Allow force pushes** และ **Allow deletions**
9. กด **Create / Save changes**

### แบบที่ 2 — ผ่าน GitHub CLI (ต้องล็อกอินด้วยบัญชีที่มี admin)

```bash
gh api -X PUT repos/divaparadise/Divaparadises/branches/main/protection \
  -H "Accept: application/vnd.github+json" \
  -F "required_status_checks[strict]=true" \
  -F "required_status_checks[contexts][]=verify" \
  -F "required_status_checks[contexts][]=prisma" \
  -F "enforce_admins=false" \
  -F "required_linear_history=false" \
  -F "allow_force_pushes=false" \
  -F "allow_deletions=false" \
  -F "required_conversation_resolution=true"
```

ตรวจสอบผลลัพธ์:

```bash
gh api repos/divaparadise/Divaparadises/branches/main/protection
```

## หมายเหตุ

- ชื่อ status check ต้องตรงกับ **ชื่อ job** ใน `ci.yml` เป๊ะ ๆ (`verify`, `prisma`) — ถ้าเปลี่ยนชื่อ job ต้องอัปเดตที่นี่ด้วย
- ถ้าเปิด `enforce_admins` จะบังคับกับผู้ดูแลระบบด้วย (ระวังการล็อกตัวเอง)
- ต้องมี pull request ก่อนจึงจะ merge ได้ — push ตรงขึ้น `main` จะถูกบล็อก

## ทางเลือกที่ 3 — soft gate (ไม่ต้องใช้ branch protection)

ถ้าไม่ต้องการอัปเกรดแผน สามารถบังคับให้ **Vercel deploy รอ CI ผ่านก่อน** ได้โดยไม่ต้องใช้ branch protection:

1. ใน Vercel: **Settings → Git** → ปิด “Automatically deploy from git” (หรือตั้ง build command ให้ skip)
2. ใช้ workflow `.github/workflows/deploy-after-ci.yml` ที่มีอยู่แล้วใน repo (ดูตัวอย่างด้านล่าง)

```yaml
name: Deploy after CI

on:
  workflow_run:
    workflows: ["CI"]
    types: [completed]
    branches: [main]

jobs:
  deploy:
    if: ${{ github.event.workflow_run.conclusion == 'success' }}
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm install --global vercel@latest
      - run: vercel pull --yes --environment=production --token=${{ secrets.VERCEL_TOKEN }}
      - run: vercel build --prod --token=${{ secrets.VERCEL_TOKEN }}
      - run: vercel deploy --prebuilt --prod --token=${{ secrets.VERCEL_TOKEN }}
```

ข้อจำกัดของ soft gate: เป็นการบังคับแบบ “ขนบธรรมเนียม” ไม่ใช่การล็อกที่ GitHub บังคับ — ยังสามารถ push ตรงเข้า `main` ได้โดยที่ไม่มี PR และไม่มีใครบังคับให้ผ่าน review แต่อย่างน้อย production deploy จะไม่รันถ้า CI ไม่ผ่าน