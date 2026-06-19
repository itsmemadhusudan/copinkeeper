import { formatCurrency } from "@/lib/utils";
import type { IncomeStatement } from "@/lib/actions/reports";
import { ReportDocumentHeader } from "@/components/reports/report-document-header";
import { Separator } from "@/components/ui/separator";

type IncomeStatementReportProps = {
  statement: IncomeStatement;
  currency: string;
  accountName: string;
  generatedAt: string;
};

function StatementSection({
  title,
  items,
  total,
  totalLabel,
  currency,
  variant,
}: {
  title: string;
  items: { categoryName: string; amount: number; percentage: number }[];
  total: number;
  totalLabel: string;
  currency: string;
  variant: "income" | "expense";
}) {
  const amountClass =
    variant === "income" ? "text-green-600" : "text-red-600";

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
        {title}
      </h3>
      {items.length === 0 ? (
        <p className="py-4 text-sm text-muted-foreground">
          No {variant === "income" ? "income" : "expense"} recorded this period.
        </p>
      ) : (
        <div className="space-y-1">
          {items.map((item) => (
            <div
              key={item.categoryName}
              className="flex items-center justify-between rounded-md px-2 py-2 hover:bg-muted/40"
            >
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{item.categoryName}</span>
                <span className="text-xs text-muted-foreground">
                  {item.percentage.toFixed(1)}%
                </span>
              </div>
              <span className={`text-sm font-semibold ${amountClass}`}>
                {formatCurrency(item.amount, currency)}
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between border-t pt-3 font-semibold">
        <span>{totalLabel}</span>
        <span className={amountClass}>{formatCurrency(total, currency)}</span>
      </div>
    </div>
  );
}

export function IncomeStatementReport({
  statement,
  currency,
  accountName,
  generatedAt,
}: IncomeStatementReportProps) {
  const netPositive = statement.netIncome >= 0;

  return (
    <div className="space-y-6">
      <ReportDocumentHeader
        title="Income Statement"
        subtitle="Profit and loss summary for the selected period"
        accountName={accountName}
        period={statement.monthLabel}
        generatedAt={generatedAt}
      />

      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <StatementSection
          title="Revenue"
          items={statement.incomeByCategory}
          total={statement.totalIncome}
          totalLabel="Total Revenue"
          currency={currency}
          variant="income"
        />

        <Separator className="my-6" />

        <StatementSection
          title="Expenses"
          items={statement.expenseByCategory}
          total={statement.totalExpenses}
          totalLabel="Total Expenses"
          currency={currency}
          variant="expense"
        />

        <Separator className="my-6" />

        <div className="flex items-center justify-between rounded-lg bg-muted/40 px-4 py-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide">
              Net {netPositive ? "Surplus" : "Deficit"}
            </p>
            <p className="text-xs text-muted-foreground">
              Revenue minus expenses
            </p>
          </div>
          <p
            className={`text-2xl font-bold ${netPositive ? "text-green-600" : "text-red-600"}`}
          >
            {formatCurrency(statement.netIncome, currency)}
          </p>
        </div>
      </div>
    </div>
  );
}
