import { formatCurrency } from "@/lib/utils";
import type { ReportsOverview } from "@/lib/actions/reports";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  TrendingUp,
  Wallet,
} from "lucide-react";

type ReportsOverviewCardsProps = {
  overview: ReportsOverview;
};

export function ReportsOverviewCards({ overview }: ReportsOverviewCardsProps) {
  const { currency } = overview;

  const cards = [
    {
      title: "Current Balance",
      value: formatCurrency(overview.currentBalance, currency),
      subtitle: overview.accountName,
      icon: Wallet,
      className: "text-foreground",
    },
    {
      title: "Income This Month",
      value: formatCurrency(overview.thisMonthIncome, currency),
      subtitle: overview.monthLabel,
      icon: ArrowUpRight,
      className: "text-green-600",
    },
    {
      title: "Expenses This Month",
      value: formatCurrency(overview.thisMonthExpenses, currency),
      subtitle: overview.monthLabel,
      icon: ArrowDownLeft,
      className: "text-red-600",
    },
    {
      title: "Net This Month",
      value: formatCurrency(overview.thisMonthNet, currency),
      subtitle: overview.thisMonthNet >= 0 ? "Surplus" : "Deficit",
      icon: TrendingUp,
      className:
        overview.thisMonthNet >= 0 ? "text-green-600" : "text-red-600",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className={`text-2xl font-bold tracking-tight ${card.className}`}>
                {card.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {card.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export function ReportsOpeningBalance({ overview }: ReportsOverviewCardsProps) {
  return (
    <div className="flex items-center gap-2 rounded-lg border bg-muted/30 px-4 py-3 text-sm">
      <Landmark className="h-4 w-4 text-muted-foreground" />
      <span className="text-muted-foreground">Opening balance:</span>
      <span className="font-semibold">
        {formatCurrency(overview.openingBalance, overview.currency)}
      </span>
    </div>
  );
}
