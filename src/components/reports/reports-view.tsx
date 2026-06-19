"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ReportsOpeningBalance,
  ReportsOverviewCards,
} from "@/components/reports/reports-overview";
import { LedgerReport } from "@/components/reports/ledger-report";
import { IncomeStatementReport } from "@/components/reports/income-statement-report";
import { MonthlyReportsTable } from "@/components/reports/monthly-reports-table";
import { EmailReportActions } from "@/components/reports/email-report-actions";
import type {
  IncomeStatement,
  LedgerEntry,
  MonthlyReportRow,
  ReportsOverview,
} from "@/lib/actions/reports";

type ReportsViewProps = {
  overview: ReportsOverview;
  ledger: {
    entries: LedgerEntry[];
    openingBalance: number;
    closingBalance: number;
    monthLabel: string;
  };
  incomeStatement: IncomeStatement;
  monthlyReports: MonthlyReportRow[];
  generatedAt: string;
  selectedMonth: string;
};

export function ReportsView({
  overview,
  ledger,
  incomeStatement,
  monthlyReports,
  generatedAt,
  selectedMonth,
}: ReportsViewProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "overview";

  function setTab(tab: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", tab);
    router.push(`/reports?${params.toString()}`);
  }

  return (
    <div className="space-y-6 print:space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h2 className="text-lg font-semibold">Financial Reports</h2>
          <p className="text-sm text-muted-foreground">
            Ledger, income statement, and monthly performance —{" "}
            {overview.monthLabel}
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <EmailReportActions
            selectedMonth={selectedMonth}
            monthLabel={overview.monthLabel}
          />
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="mr-2 h-4 w-4" />
            Print Report
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setTab} className="print:hidden">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="ledger">Ledger</TabsTrigger>
          <TabsTrigger value="income-statement">Income Statement</TabsTrigger>
          <TabsTrigger value="monthly">Monthly Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">
          <ReportsOverviewCards overview={overview} />
          <ReportsOpeningBalance overview={overview} />
        </TabsContent>

        <TabsContent value="ledger" className="mt-6">
          <LedgerReport
            entries={ledger.entries}
            openingBalance={ledger.openingBalance}
            closingBalance={ledger.closingBalance}
            currency={overview.currency}
            monthLabel={ledger.monthLabel}
            accountName={overview.accountName}
            generatedAt={generatedAt}
          />
        </TabsContent>

        <TabsContent value="income-statement" className="mt-6">
          <IncomeStatementReport
            statement={incomeStatement}
            currency={overview.currency}
            accountName={overview.accountName}
            generatedAt={generatedAt}
          />
        </TabsContent>

        <TabsContent value="monthly" className="mt-6">
          <MonthlyReportsTable
            rows={monthlyReports}
            currency={overview.currency}
            accountName={overview.accountName}
            generatedAt={generatedAt}
          />
        </TabsContent>
      </Tabs>

      <div className="hidden space-y-8 print:block">
        <ReportsOverviewCards overview={overview} />
        <LedgerReport
          entries={ledger.entries}
          openingBalance={ledger.openingBalance}
          closingBalance={ledger.closingBalance}
          currency={overview.currency}
          monthLabel={ledger.monthLabel}
          accountName={overview.accountName}
          generatedAt={generatedAt}
        />
        <IncomeStatementReport
          statement={incomeStatement}
          currency={overview.currency}
          accountName={overview.accountName}
          generatedAt={generatedAt}
        />
        <MonthlyReportsTable
          rows={monthlyReports}
          currency={overview.currency}
          accountName={overview.accountName}
          generatedAt={generatedAt}
        />
      </div>
    </div>
  );
}
