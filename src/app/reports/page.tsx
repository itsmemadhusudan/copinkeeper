import { Suspense } from "react";
import { format } from "date-fns";
import { AppShell } from "@/components/layout/app-shell";
import { Header } from "@/components/layout/header";
import { ReportsMonthPicker } from "@/components/reports/reports-month-picker";
import { ReportsView } from "@/components/reports/reports-view";
import {
  getIncomeStatement,
  getLedger,
  getMonthlyReports,
  getReportsOverview,
} from "@/lib/actions/reports";
import { parseMonthParam } from "@/lib/params";

type ReportsPageProps = {
  searchParams: Promise<{ month?: string; tab?: string }>;
};

export default async function ReportsPage({ searchParams }: ReportsPageProps) {
  const params = await searchParams;
  const selectedMonth = parseMonthParam(params.month);
  const generatedAt = format(new Date(), "dd MMM yyyy, hh:mm a");

  const [overview, ledger, incomeStatement, monthlyReports] =
    await Promise.all([
      getReportsOverview(selectedMonth),
      getLedger(selectedMonth),
      getIncomeStatement(selectedMonth),
      getMonthlyReports(12),
    ]);

  return (
    <AppShell>
      <Header title="Reports">
        <Suspense fallback={null}>
          <ReportsMonthPicker />
        </Suspense>
      </Header>
      <main className="flex-1 p-4 md:p-6">
        <ReportsView
          overview={overview}
          ledger={ledger}
          incomeStatement={incomeStatement}
          monthlyReports={monthlyReports}
          generatedAt={generatedAt}
          selectedMonth={selectedMonth}
        />
      </main>
    </AppShell>
  );
}
