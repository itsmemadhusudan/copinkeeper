"use server";

import {
  startOfMonth,
  endOfMonth,
  parseISO,
  subMonths,
  format,
} from "date-fns";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";
import { getAccount } from "@/lib/actions/transactions";

export type LedgerEntry = {
  id: string;
  date: Date;
  description: string;
  category: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  runningBalance: number;
};

export type CategoryBreakdown = {
  categoryId: string;
  categoryName: string;
  amount: number;
  percentage: number;
};

export type IncomeStatement = {
  month: string;
  monthLabel: string;
  incomeByCategory: CategoryBreakdown[];
  expenseByCategory: CategoryBreakdown[];
  totalIncome: number;
  totalExpenses: number;
  netIncome: number;
};

export type MonthlyReportRow = {
  month: string;
  monthLabel: string;
  income: number;
  expenses: number;
  net: number;
  transactionCount: number;
};

export type ReportsOverview = {
  currentBalance: number;
  openingBalance: number;
  thisMonthIncome: number;
  thisMonthExpenses: number;
  thisMonthNet: number;
  currency: string;
  accountName: string;
  monthLabel: string;
};

async function getTransactionsBeforeMonth(monthStart: Date) {
  return prisma.transaction.findMany({
    where: { date: { lt: monthStart } },
    select: { type: true, amount: true },
  });
}

function sumByType(
  transactions: { type: string; amount: number }[],
  type: "INCOME" | "EXPENSE",
) {
  return transactions
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0);
}

export async function getReportsOverview(month: string): Promise<ReportsOverview> {
  await requireAuth();
  const account = await getAccount();
  const date = parseISO(`${month}-01`);
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  const [allTimeAgg, monthTransactions] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["type"],
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      where: { date: { gte: monthStart, lte: monthEnd } },
      select: { type: true, amount: true },
    }),
  ]);

  const totalIncome =
    allTimeAgg.find((a) => a.type === "INCOME")?._sum.amount ?? 0;
  const totalExpenses =
    allTimeAgg.find((a) => a.type === "EXPENSE")?._sum.amount ?? 0;

  const thisMonthIncome = sumByType(monthTransactions, "INCOME");
  const thisMonthExpenses = sumByType(monthTransactions, "EXPENSE");

  return {
    currentBalance: account.initialBalance + totalIncome - totalExpenses,
    openingBalance: account.initialBalance,
    thisMonthIncome,
    thisMonthExpenses,
    thisMonthNet: thisMonthIncome - thisMonthExpenses,
    currency: account.currency,
    accountName: account.name,
    monthLabel: format(date, "MMMM yyyy"),
  };
}

export async function getLedger(month: string): Promise<{
  entries: LedgerEntry[];
  openingBalance: number;
  closingBalance: number;
  currency: string;
  monthLabel: string;
}> {
  await requireAuth();
  const account = await getAccount();
  const date = parseISO(`${month}-01`);
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  const [priorTransactions, monthTransactions] = await Promise.all([
    getTransactionsBeforeMonth(monthStart),
    prisma.transaction.findMany({
      where: { date: { gte: monthStart, lte: monthEnd } },
      include: { category: true },
      orderBy: [{ date: "asc" }, { createdAt: "asc" }],
    }),
  ]);

  const priorIncome = sumByType(priorTransactions, "INCOME");
  const priorExpenses = sumByType(priorTransactions, "EXPENSE");
  let runningBalance =
    account.initialBalance + priorIncome - priorExpenses;

  const openingBalance = runningBalance;

  const entries: LedgerEntry[] = monthTransactions.map((tx) => {
    const delta = tx.type === "INCOME" ? tx.amount : -tx.amount;
    runningBalance += delta;
    return {
      id: tx.id,
      date: tx.date,
      description: tx.description,
      category: tx.category.name,
      type: tx.type,
      amount: tx.amount,
      runningBalance,
    };
  });

  return {
    entries,
    openingBalance,
    closingBalance: runningBalance,
    currency: account.currency,
    monthLabel: format(date, "MMMM yyyy"),
  };
}

export async function getIncomeStatement(
  month: string,
): Promise<IncomeStatement> {
  await requireAuth();
  const date = parseISO(`${month}-01`);
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  const transactions = await prisma.transaction.findMany({
    where: { date: { gte: monthStart, lte: monthEnd } },
    include: { category: true },
  });

  const incomeMap = new Map<string, { name: string; amount: number }>();
  const expenseMap = new Map<string, { name: string; amount: number }>();

  for (const tx of transactions) {
    const map = tx.type === "INCOME" ? incomeMap : expenseMap;
    const existing = map.get(tx.categoryId);
    if (existing) {
      existing.amount += tx.amount;
    } else {
      map.set(tx.categoryId, {
        name: tx.category.name,
        amount: tx.amount,
      });
    }
  }

  const totalIncome = [...incomeMap.values()].reduce(
    (sum, c) => sum + c.amount,
    0,
  );
  const totalExpenses = [...expenseMap.values()].reduce(
    (sum, c) => sum + c.amount,
    0,
  );

  const toBreakdown = (
    map: Map<string, { name: string; amount: number }>,
    total: number,
  ): CategoryBreakdown[] =>
    [...map.entries()]
      .map(([categoryId, { name, amount }]) => ({
        categoryId,
        categoryName: name,
        amount,
        percentage: total > 0 ? (amount / total) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);

  return {
    month,
    monthLabel: format(date, "MMMM yyyy"),
    incomeByCategory: toBreakdown(incomeMap, totalIncome),
    expenseByCategory: toBreakdown(expenseMap, totalExpenses),
    totalIncome,
    totalExpenses,
    netIncome: totalIncome - totalExpenses,
  };
}

export async function getMonthlyReports(
  months = 12,
): Promise<MonthlyReportRow[]> {
  await requireAuth();
  const now = new Date();
  const rows: MonthlyReportRow[] = [];

  for (let i = 0; i < months; i++) {
    const date = subMonths(now, i);
    const month = format(date, "yyyy-MM");
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);

    const transactions = await prisma.transaction.findMany({
      where: { date: { gte: monthStart, lte: monthEnd } },
      select: { type: true, amount: true },
    });

    const income = sumByType(transactions, "INCOME");
    const expenses = sumByType(transactions, "EXPENSE");

    rows.push({
      month,
      monthLabel: format(date, "MMMM yyyy"),
      income,
      expenses,
      net: income - expenses,
      transactionCount: transactions.length,
    });
  }

  return rows;
}
