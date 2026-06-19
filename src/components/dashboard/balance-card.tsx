import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet } from "lucide-react";

type BalanceCardProps = {
  balance: number;
  currency: string;
};

export function BalanceCard({ balance, currency }: BalanceCardProps) {
  const isNegative = balance < 0;

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Current Balance
        </CardTitle>
        <Wallet className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p
          className={`text-3xl font-bold tracking-tight ${isNegative ? "text-destructive" : "text-foreground"}`}
        >
          {formatCurrency(balance, currency)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Opening balance + income − expenses
        </p>
      </CardContent>
    </Card>
  );
}
