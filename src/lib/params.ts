import { format } from "date-fns";
import type { TransactionType } from "@/generated/prisma/client";

const MONTH_REGEX = /^\d{4}-\d{2}$/;

export function getCurrentMonth(): string {
  return format(new Date(), "yyyy-MM");
}

export function parseMonthParam(month?: string | null): string {
  if (!month || !MONTH_REGEX.test(month)) {
    return getCurrentMonth();
  }
  const date = new Date(`${month}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return getCurrentMonth();
  }
  return month;
}

export function parseOptionalMonthParam(
  month?: string | null,
): string | undefined {
  if (!month || month === "all") return undefined;
  if (!MONTH_REGEX.test(month)) return undefined;
  const date = new Date(`${month}-01T00:00:00`);
  if (Number.isNaN(date.getTime())) return undefined;
  return month;
}

export function parsePageParam(page?: string | null): number {
  const parsed = parseInt(page ?? "1", 10);
  if (Number.isNaN(parsed) || parsed < 1) return 1;
  return parsed;
}

export function parseTransactionTypeParam(
  type?: string | null,
): TransactionType | undefined {
  if (type === "INCOME" || type === "EXPENSE") return type;
  return undefined;
}
