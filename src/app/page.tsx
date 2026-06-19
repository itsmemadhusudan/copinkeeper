import { Suspense } from "react";
import { format } from "date-fns";
import { AppShell } from "@/components/layout/app-shell";
import { Header } from "@/components/layout/header";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { MonthlySummary } from "@/components/dashboard/monthly-summary";
import { MonthPicker } from "@/components/dashboard/month-picker";
import { RecentTransactions } from "@/components/dashboard/recent-transactions";
import { getCategories } from "@/lib/actions/categories";
import {
  getAccount,
  getCurrentBalance,
  getMonthlySummary,
  getRecentTransactions,
} from "@/lib/actions/transactions";
import { parseMonthParam } from "@/lib/params";
import { trySendScheduledMonthEndReport } from "@/lib/email/reports-service";

type DashboardPageProps = {
  searchParams: Promise<{ month?: string }>;
};

export default async function DashboardPage({
  searchParams,
}: DashboardPageProps) {
  const params = await searchParams;
  const selectedMonth = parseMonthParam(params.month);
  const monthLabel = format(new Date(`${selectedMonth}-01`), "MMMM yyyy");

  const [account, balance, summary, transactions, categories] =
    await Promise.all([
      getAccount(),
      getCurrentBalance(),
      getMonthlySummary(selectedMonth),
      getRecentTransactions(10, selectedMonth),
      getCategories(),
      trySendScheduledMonthEndReport(),
    ]);

  return (
    <AppShell>
      <Header title="Dashboard">
        <Suspense fallback={null}>
          <MonthPicker />
        </Suspense>
      </Header>
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <BalanceCard balance={balance.balance} currency={balance.currency} />
        <MonthlySummary
          income={summary.income}
          expenses={summary.expenses}
          net={summary.net}
          currency={account.currency}
          monthLabel={monthLabel}
        />
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">
            Transactions — {monthLabel}
          </h2>
          <RecentTransactions
            transactions={transactions}
            categories={categories}
            currency={account.currency}
            emptyMessage={`No transactions in ${monthLabel}. Add income or expense to get started.`}
          />
        </div>
      </main>
    </AppShell>
  );
}
