import { formatCurrency } from "@/lib/utils";
import type { MonthlyReportRow } from "@/lib/actions/reports";
import { ReportDocumentHeader } from "@/components/reports/report-document-header";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type MonthlyReportsTableProps = {
  rows: MonthlyReportRow[];
  currency: string;
  accountName: string;
  generatedAt: string;
};

export function MonthlyReportsTable({
  rows,
  currency,
  accountName,
  generatedAt,
}: MonthlyReportsTableProps) {
  const totals = rows.reduce(
    (acc, row) => ({
      income: acc.income + row.income,
      expenses: acc.expenses + row.expenses,
      net: acc.net + row.net,
      count: acc.count + row.transactionCount,
    }),
    { income: 0, expenses: 0, net: 0, count: 0 },
  );

  return (
    <div className="space-y-6">
      <ReportDocumentHeader
        title="Monthly Reports"
        subtitle="Twelve-month income, expense, and net performance overview"
        accountName={accountName}
        period="Last 12 months"
        generatedAt={generatedAt}
      />

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead>Month</TableHead>
              <TableHead className="text-right text-green-700">Income</TableHead>
              <TableHead className="text-right text-red-700">Expenses</TableHead>
              <TableHead className="text-right">Net</TableHead>
              <TableHead className="text-right">Transactions</TableHead>
              <TableHead className="text-right">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.month}>
                <TableCell className="font-medium">{row.monthLabel}</TableCell>
                <TableCell className="text-right text-green-600">
                  {formatCurrency(row.income, currency)}
                </TableCell>
                <TableCell className="text-right text-red-600">
                  {formatCurrency(row.expenses, currency)}
                </TableCell>
                <TableCell
                  className={`text-right font-medium ${row.net >= 0 ? "text-green-600" : "text-red-600"}`}
                >
                  {formatCurrency(row.net, currency)}
                </TableCell>
                <TableCell className="text-right text-muted-foreground">
                  {row.transactionCount}
                </TableCell>
                <TableCell className="text-right">
                  <Badge variant={row.net >= 0 ? "default" : "outline"}>
                    {row.net >= 0 ? "Surplus" : "Deficit"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            <TableRow className="bg-muted/30 font-semibold">
              <TableCell>12-Month Total</TableCell>
              <TableCell className="text-right text-green-600">
                {formatCurrency(totals.income, currency)}
              </TableCell>
              <TableCell className="text-right text-red-600">
                {formatCurrency(totals.expenses, currency)}
              </TableCell>
              <TableCell
                className={`text-right ${totals.net >= 0 ? "text-green-600" : "text-red-600"}`}
              >
                {formatCurrency(totals.net, currency)}
              </TableCell>
              <TableCell className="text-right text-muted-foreground">
                {totals.count}
              </TableCell>
              <TableCell />
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
