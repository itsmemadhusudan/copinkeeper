import { prisma } from "@/lib/prisma";

function parseInitialBalanceFromEnv(): number {
  const raw = parseFloat(process.env.INITIAL_BALANCE ?? "0");
  if (Number.isNaN(raw)) return 0;
  return Math.round(raw * 100);
}

export async function ensureAccount() {
  const existing = await prisma.account.findFirst();
  if (existing) return existing;

  return prisma.account.create({
    data: {
      name: "Main Account",
      initialBalance: parseInitialBalanceFromEnv(),
      currency: "NPR",
    },
  });
}

export async function ensureDefaultCategories() {
  const count = await prisma.category.count();
  if (count > 0) return;

  const defaults = [
    { name: "Salary", type: "INCOME" as const, color: "#22c55e" },
    { name: "Freelance", type: "INCOME" as const, color: "#10b981" },
    { name: "Food", type: "EXPENSE" as const, color: "#f97316" },
    { name: "Rent", type: "EXPENSE" as const, color: "#ef4444" },
    { name: "Transport", type: "EXPENSE" as const, color: "#3b82f6" },
    { name: "Utilities", type: "EXPENSE" as const, color: "#8b5cf6" },
    { name: "Shopping", type: "EXPENSE" as const, color: "#ec4899" },
    { name: "Other Income", type: "INCOME" as const, color: "#6b7280" },
    { name: "Other Expense", type: "EXPENSE" as const, color: "#6b7280" },
  ];

  await prisma.category.createMany({ data: defaults });
}
