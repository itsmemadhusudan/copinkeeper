import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CURRENCY_LOCALES: Record<string, string> = {
  NPR: "en-NP",
  USD: "en-US",
  INR: "en-IN",
  EUR: "de-DE",
  GBP: "en-GB",
};

export function formatCurrency(
  amountInSmallestUnit: number,
  currency = "NPR",
): string {
  const code = currency.toUpperCase();
  const locale = CURRENCY_LOCALES[code] ?? "en-US";
  const amount = amountInSmallestUnit / 100;

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${code} ${amount.toLocaleString(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })}`;
  }
}

/** Transaction amounts — must be > 0 */
export function parseAmountToSmallestUnit(value: string | number): number {
  const num = typeof value === "number" ? value : parseFloat(value);
  if (Number.isNaN(num) || num <= 0) {
    throw new Error("Invalid amount");
  }
  return Math.round(num * 100);
}

/** Opening balance — allows zero and negative values */
export function parseBalanceToSmallestUnit(value: string | number): number {
  const num = typeof value === "number" ? value : parseFloat(value);
  if (Number.isNaN(num)) {
    throw new Error("Invalid balance");
  }
  return Math.round(num * 100);
}

export function amountInputFromSmallestUnit(amountInSmallestUnit: number): string {
  return (amountInSmallestUnit / 100).toFixed(2);
}
