import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Header } from "@/components/layout/header";
import { TransactionFilters } from "@/components/transactions/transaction-filters";
import { TransactionTable } from "@/components/transactions/transaction-table";
import { getCategories } from "@/lib/actions/categories";
import { getAccount, getTransactions } from "@/lib/actions/transactions";
import {
  parseOptionalMonthParam,
  parsePageParam,
  parseTransactionTypeParam,
} from "@/lib/params";

type TransactionsPageProps = {
  searchParams: Promise<{
    month?: string;
    type?: string;
    categoryId?: string;
    search?: string;
    page?: string;
  }>;
};

export default async function TransactionsPage({
  searchParams,
}: TransactionsPageProps) {
  const params = await searchParams;

  const [account, categories, result] = await Promise.all([
    getAccount(),
    getCategories(),
    getTransactions({
      month: parseOptionalMonthParam(params.month),
      type: parseTransactionTypeParam(params.type),
      categoryId: params.categoryId,
      search: params.search,
      page: parsePageParam(params.page),
      pageSize: 20,
    }),
  ]);

  return (
    <AppShell>
      <Header title="Transactions" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <Suspense
          fallback={<div className="h-24 animate-pulse rounded-lg bg-muted" />}
        >
          <TransactionFilters categories={categories} />
        </Suspense>
        <Suspense
          fallback={<div className="h-64 animate-pulse rounded-lg bg-muted" />}
        >
          <TransactionTable
            transactions={result.transactions}
            categories={categories}
            currency={account.currency}
            page={result.page}
            totalPages={result.totalPages}
          />
        </Suspense>
      </main>
    </AppShell>
  );
}
