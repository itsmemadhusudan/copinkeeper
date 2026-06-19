import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownLeft, ArrowUpRight, TrendingUp } from "lucide-react";

type MonthlySummaryProps = {
  income: number;
  expenses: number;
  net: number;
  currency: string;
  monthLabel: string;
};

export function MonthlySummary({
  income,
  expenses,
  net,
  currency,
  monthLabel,
}: MonthlySummaryProps) {
  return (
    <div className="space-y-2">
      <h2 className="text-sm font-medium text-muted-foreground">
        {monthLabel} Summary
      </h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Income
            </CardTitle>
            <ArrowUpRight className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(income, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Expenses
            </CardTitle>
            <ArrowDownLeft className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(expenses, currency)}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Net
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-bold ${net >= 0 ? "text-green-600" : "text-red-600"}`}
            >
              {formatCurrency(net, currency)}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
