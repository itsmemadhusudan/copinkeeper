"use server";

import { revalidatePath } from "next/cache";
import { startOfMonth, endOfMonth, parseISO, isValid } from "date-fns";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";
import { ensureAccount } from "@/lib/account";
import { parseAmountToSmallestUnit } from "@/lib/utils";
import { transactionSchema } from "@/lib/validations";
import { revalidateApp } from "@/lib/revalidate";
import { parseOptionalMonthParam, parsePageParam } from "@/lib/params";
import { sendExpenseCreatedEmail } from "@/lib/email/reports-service";
import type { TransactionType } from "@/generated/prisma/client";

export type TransactionFilters = {
  month?: string;
  type?: TransactionType;
  categoryId?: string;
  search?: string;
  page?: number;
  pageSize?: number;
};

export async function getAccount() {
  await requireAuth();
  return ensureAccount();
}

export async function getCurrentBalance() {
  await requireAuth();
  const account = await getAccount();

  const aggregates = await prisma.transaction.groupBy({
    by: ["type"],
    _sum: { amount: true },
  });

  const income =
    aggregates.find((a) => a.type === "INCOME")?._sum.amount ?? 0;
  const expenses =
    aggregates.find((a) => a.type === "EXPENSE")?._sum.amount ?? 0;

  return {
    balance: account.initialBalance + income - expenses,
    currency: account.currency,
    income,
    expenses,
  };
}

export async function getMonthlySummary(month: string) {
  await requireAuth();
  const date = parseISO(`${month}-01`);
  if (!isValid(date)) {
    return { income: 0, expenses: 0, net: 0 };
  }
  const start = startOfMonth(date);
  const end = endOfMonth(date);

  const transactions = await prisma.transaction.findMany({
    where: { date: { gte: start, lte: end } },
    select: { type: true, amount: true },
  });

  const income = transactions
    .filter((t) => t.type === "INCOME")
    .reduce((sum, t) => sum + t.amount, 0);
  const expenses = transactions
    .filter((t) => t.type === "EXPENSE")
    .reduce((sum, t) => sum + t.amount, 0);

  return { income, expenses, net: income - expenses };
}

export async function getTransactions(filters: TransactionFilters = {}) {
  await requireAuth();

  const page = parsePageParam(String(filters.page ?? 1));
  const pageSize = filters.pageSize ?? 20;
  const skip = (page - 1) * pageSize;

  const where: {
    type?: TransactionType;
    categoryId?: string;
    date?: { gte: Date; lte: Date };
    OR?: Array<
      | { description: { contains: string } }
      | { notes: { contains: string } }
    >;
  } = {};

  if (filters.type) where.type = filters.type;
  if (filters.categoryId) where.categoryId = filters.categoryId;

  const month = parseOptionalMonthParam(filters.month);
  if (month) {
    const date = parseISO(`${month}-01`);
    if (isValid(date)) {
      where.date = { gte: startOfMonth(date), lte: endOfMonth(date) };
    }
  }

  if (filters.search?.trim()) {
    const search = filters.search.trim();
    where.OR = [
      { description: { contains: search } },
      { notes: { contains: search } },
    ];
  }

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: { category: true },
      orderBy: { date: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    transactions,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getRecentTransactions(limit = 10, month?: string) {
  await requireAuth();

  const parsedMonth = parseOptionalMonthParam(month);
  const where: { date?: { gte: Date; lte: Date } } = {};

  if (parsedMonth) {
    const date = parseISO(`${parsedMonth}-01`);
    if (isValid(date)) {
      where.date = { gte: startOfMonth(date), lte: endOfMonth(date) };
    }
  }

  return prisma.transaction.findMany({
    where,
    include: { category: true },
    orderBy: { date: "desc" },
    take: limit,
  });
}

export async function createTransaction(formData: FormData) {
  await requireAuth();

  const raw = {
    type: formData.get("type"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    date: formData.get("date"),
    categoryId: formData.get("categoryId"),
    notes: formData.get("notes") || undefined,
  };

  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
  });

  if (!category || category.type !== parsed.data.type) {
    return { error: "Category does not match transaction type" };
  }

  try {
    const created = await prisma.transaction.create({
      data: {
        type: parsed.data.type,
        amount: parseAmountToSmallestUnit(parsed.data.amount),
        description: parsed.data.description,
        date: parseISO(parsed.data.date),
        categoryId: parsed.data.categoryId,
        notes: parsed.data.notes,
      },
      include: { category: true },
    });

    if (created.type === "EXPENSE") {
      const account = await ensureAccount();
      void sendExpenseCreatedEmail({
        id: created.id,
        description: created.description,
        amount: created.amount,
        date: created.date,
        categoryName: created.category.name,
        currency: account.currency,
      }).catch(() => {});
    }
  } catch {
    return { error: "Failed to create transaction" };
  }

  revalidateApp();
  return { success: true };
}

export async function updateTransaction(id: string, formData: FormData) {
  await requireAuth();

  const raw = {
    type: formData.get("type"),
    amount: formData.get("amount"),
    description: formData.get("description"),
    date: formData.get("date"),
    categoryId: formData.get("categoryId"),
    notes: formData.get("notes") || undefined,
  };

  const parsed = transactionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const category = await prisma.category.findUnique({
    where: { id: parsed.data.categoryId },
  });

  if (!category || category.type !== parsed.data.type) {
    return { error: "Category does not match transaction type" };
  }

  try {
    await prisma.transaction.update({
      where: { id },
      data: {
        type: parsed.data.type,
        amount: parseAmountToSmallestUnit(parsed.data.amount),
        description: parsed.data.description,
        date: parseISO(parsed.data.date),
        categoryId: parsed.data.categoryId,
        notes: parsed.data.notes,
      },
    });
  } catch {
    return { error: "Failed to update transaction" };
  }

  revalidateApp();
  return { success: true };
}

export async function deleteTransaction(id: string) {
  await requireAuth();

  try {
    await prisma.transaction.delete({ where: { id } });
  } catch {
    return { error: "Failed to delete transaction" };
  }

  revalidateApp();
  return { success: true };
}
