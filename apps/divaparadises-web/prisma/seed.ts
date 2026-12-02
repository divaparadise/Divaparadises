// Prisma seed — Divaparadises
// ---------------------------------------------------------------------------
// รันด้วย: `npm run db:seed` (หรือ `npx prisma db seed`)
// Seed ครบ 5 ตาราง: Role → Member → Profile → Wallet → Transaction
// - ทุกขั้นตอน idempotent (รันซ้ำได้ ไม่เกิดข้อมูลซ้ำ)
// - รหัสผ่าน demo hash ด้วย node:crypto (scrypt) — ไม่ติดตั้งแพ็กเกจเพิ่ม
import "dotenv/config";

import { randomBytes, scryptSync } from "node:crypto";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set — ตรวจสอบ apps/divaparadises-web/.env");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

const ROLES = [
  { name: "ADMIN", description: "ผู้ดูแลระบบ — สิทธิ์เต็มทุกส่วน" },
  { name: "MODERATOR", description: "ผู้ดูแลเนื้อหา — ตรวจสอบ/จัดการคอนเทนต์" },
  { name: "MEMBER", description: "สมาชิกทั่วไป — อ่าน/ฟัง/คอมเมนต์" },
] as const;

const DEMO = {
  memberCode: "DEMO-0001",
  email: "demo@divaparadises.local",
  password: "Demo#2026!",
  displayName: "Demo User",
  currency: "USD",
  initialTransaction: "Initial Account",
} as const;

/** hash แบบ scrypt: `scrypt$<salt-hex>$<hash-hex>` (ไม่ใช้ bcrypt เพื่อไม่เพิ่ม dependency) */
function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

async function seedRoles() {
  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: { name: role.name, description: role.description },
    });
  }

  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });

  return roles;
}

async function seedMember(memberRoleId: string) {
  const existing = await prisma.member.findUnique({
    where: { email: DEMO.email },
    select: { id: true },
  });

  const member = await prisma.member.upsert({
    where: { email: DEMO.email },
    // ไม่เขียนทับ passwordHash ของสมาชิกเดิม → seed รันซ้ำได้โดยไม่เปลี่ยนค่า
    update: {
      memberCode: DEMO.memberCode,
      roleId: memberRoleId,
      status: "ACTIVE",
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
    create: {
      memberCode: DEMO.memberCode,
      email: DEMO.email,
      passwordHash: hashPassword(DEMO.password),
      roleId: memberRoleId,
      status: "ACTIVE",
      emailVerified: true,
      emailVerifiedAt: new Date(),
    },
    select: { id: true, email: true, memberCode: true },
  });

  console.log(
    `✔ Member: ${member.email} (${member.memberCode}) ${existing ? "updated" : "created"}`,
  );
  return member;
}

async function seedProfile(memberId: string) {
  const profile = await prisma.profile.upsert({
    where: { memberId },
    update: { displayName: DEMO.displayName },
    create: { memberId, displayName: DEMO.displayName },
    select: { displayName: true },
  });


  return profile;
}

async function seedWallet(memberId: string) {
  const wallet = await prisma.wallet.upsert({
    where: { memberId },
    update: { currency: DEMO.currency },
    create: { memberId, balance: 0, currency: DEMO.currency },
    select: { id: true, balance: true, currency: true },
  });


  return wallet;
}

async function seedInitialTransaction(walletId: string) {
  // Transaction ไม่มี unique key → กันซ้ำด้วยการเช็คก่อนสร้าง
  const existing = await prisma.transaction.findFirst({
    where: { walletId, description: DEMO.initialTransaction },
    select: { type: true, amount: true, description: true },
  });

  if (existing) {
    console.log(
      `✔ Transaction: ${existing.description} (${existing.type} ${existing.amount.toString()}) exists`,
    );
    return;
  }

  const created = await prisma.transaction.create({
    data: {
      walletId,
      amount: 0,
      type: "DEPOSIT",
      description: DEMO.initialTransaction,
    },
    select: { type: true, amount: true, description: true },
  });

  console.log(
    `✔ Transaction: ${created.description} (${created.type} ${created.amount.toString()}) created`,
  );
}

async function main() {


  const roles = await seedRoles();
  const memberRole = roles.find((role) => role.name === "MEMBER");

  if (!memberRole) {
    throw new Error("MEMBER role is missing");
  }

  const member = await seedMember(memberRole.id);
  await seedProfile(member.id);
  const wallet = await seedWallet(member.id);
  await seedInitialTransaction(wallet.id);

  const summary = await prisma.member.findUnique({
    where: { email: DEMO.email },
    select: {
      memberCode: true,
      email: true,
      status: true,
      role: { select: { name: true } },
      profile: { select: { displayName: true } },
      wallet: {
        select: {
          balance: true,
          currency: true,
          transactions: {
            select: { type: true, amount: true, description: true },
            orderBy: { createdAt: "asc" },
          },
        },
      },
    },
  });

  // แปลง Decimal → string เพื่อให้ log อ่านง่าย

  console.dir(
    {
      memberCode: summary?.memberCode,
      email: summary?.email,
      status: summary?.status,
      role: summary?.role?.name,
      profile: summary?.profile?.displayName,
      wallet: summary?.wallet
        ? {
            balance: summary.wallet.balance.toString(),
            currency: summary.wallet.currency,
            transactions: summary.wallet.transactions.map((tx) => ({
              type: tx.type,
              amount: tx.amount.toString(),
              description: tx.description,
            })),
          }
        : null,
    },
    { depth: null },
  );
}

main()
  .catch((error) => {
    console.error("[seed] failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
