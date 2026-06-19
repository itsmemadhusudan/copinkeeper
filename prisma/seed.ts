import "dotenv/config";
import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, TransactionType } from "../src/generated/prisma/client";
import bcrypt from "bcryptjs";

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL ?? "file:./dev.db";
  if (url.startsWith("file:")) {
    const filePath = url.replace(/^file:/, "");
    if (!path.isAbsolute(filePath)) {
      return `file:${path.join(process.cwd(), filePath.replace(/^\.\//, ""))}`;
    }
  }
  return url;
}

function parseInitialBalance(): number {
  const raw = parseFloat(process.env.INITIAL_BALANCE ?? "0");
  if (Number.isNaN(raw)) return 0;
  return Math.round(raw * 100);
}

const adapter = new PrismaBetterSqlite3({ url: getDatabaseUrl() });
const prisma = new PrismaClient({ adapter });

const defaultCategories = [
  { name: "Salary", type: TransactionType.INCOME, color: "#22c55e" },
  { name: "Freelance", type: TransactionType.INCOME, color: "#10b981" },
  { name: "Food", type: TransactionType.EXPENSE, color: "#f97316" },
  { name: "Rent", type: TransactionType.EXPENSE, color: "#ef4444" },
  { name: "Transport", type: TransactionType.EXPENSE, color: "#3b82f6" },
  { name: "Utilities", type: TransactionType.EXPENSE, color: "#8b5cf6" },
  { name: "Shopping", type: TransactionType.EXPENSE, color: "#ec4899" },
  { name: "Other Income", type: TransactionType.INCOME, color: "#6b7280" },
  { name: "Other Expense", type: TransactionType.EXPENSE, color: "#6b7280" },
];

async function syncAdminUser(email: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 12);
  const users = await prisma.user.findMany();

  if (users.length === 0) {
    await prisma.user.create({ data: { email, passwordHash } });
    console.log(`Created admin user: ${email}`);
    return;
  }

  const primary = users[0];
  await prisma.user.update({
    where: { id: primary.id },
    data: { email, passwordHash },
  });

  if (users.length > 1) {
    await prisma.user.deleteMany({ where: { id: { not: primary.id } } });
  }

  console.log(`Synced admin user from .env: ${email}`);
}

async function syncAccount() {
  const initialBalance = parseInitialBalance();
  const account = await prisma.account.findFirst();

  if (!account) {
    await prisma.account.create({
      data: {
        name: "Main Account",
        initialBalance,
        currency: "NPR",
      },
    });
    console.log(`Created default account (opening balance: ${process.env.INITIAL_BALANCE ?? "0"})`);
  }
}

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env");
  }

  await syncAdminUser(email, password);
  await syncAccount();

  for (const category of defaultCategories) {
    const existing = await prisma.category.findFirst({
      where: { name: category.name, type: category.type },
    });
    if (!existing) {
      await prisma.category.create({ data: category });
    }
  }

  console.log("Seed completed");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
