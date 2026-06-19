import { format } from "date-fns";
import { formatCurrency } from "@/lib/utils";
import type { LedgerEntry } from "@/lib/actions/reports";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ReportDocumentHeader } from "@/components/reports/report-document-header";

type LedgerReportProps = {
  entries: LedgerEntry[];
  openingBalance: number;
  closingBalance: number;
  currency: string;
  monthLabel: string;
  accountName: string;
  generatedAt: string;
};

export function LedgerReport({
  entries,
  openingBalance,
  closingBalance,
  currency,
  monthLabel,
  accountName,
  generatedAt,
}: LedgerReportProps) {
  return (
    <div className="space-y-6">
      <ReportDocumentHeader
        title="General Ledger"
        subtitle="Chronological record of all transactions with running balance"
        accountName={accountName}
        period={monthLabel}
        generatedAt={generatedAt}
      />

      <div className="overflow-hidden rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              <TableHead className="w-28">Date</TableHead>
              <TableHead>Particulars</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right text-green-700">Income</TableHead>
              <TableHead className="text-right text-red-700">Expense</TableHead>
              <TableHead className="text-right">Balance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow className="bg-muted/20 font-medium">
              <TableCell colSpan={5}>Opening balance</TableCell>
              <TableCell className="text-right">
                {formatCurrency(openingBalance, currency)}
              </TableCell>
            </TableRow>
            {entries.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-muted-foreground"
                >
                  No transactions recorded for this period.
                </TableCell>
              </TableRow>
            ) : (
              entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {format(new Date(entry.date), "dd MMM yyyy")}
                  </TableCell>
                  <TableCell className="font-medium">
                    {entry.description}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {entry.category}
                  </TableCell>
                  <TableCell className="text-right text-green-600">
                    {entry.type === "INCOME"
                      ? formatCurrency(entry.amount, currency)
                      : "—"}
                  </TableCell>
                  <TableCell className="text-right text-red-600">
                    {entry.type === "EXPENSE"
                      ? formatCurrency(entry.amount, currency)
                      : "—"}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(entry.runningBalance, currency)}
                  </TableCell>
                </TableRow>
              ))
            )}
            <TableRow className="bg-muted/30 font-semibold">
              <TableCell colSpan={5}>Closing balance</TableCell>
              <TableCell className="text-right">
                {formatCurrency(closingBalance, currency)}
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
