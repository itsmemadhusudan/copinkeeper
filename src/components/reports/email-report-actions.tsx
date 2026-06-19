"use client";

import { useTransition } from "react";
import { Mail, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  emailAnnualStatement,
  emailMonthlyReport,
} from "@/lib/actions/email-reports";

type EmailReportActionsProps = {
  selectedMonth: string;
  monthLabel: string;
};

export function EmailReportActions({
  selectedMonth,
  monthLabel,
}: EmailReportActionsProps) {
  const [monthlyPending, startMonthlyTransition] = useTransition();
  const [annualPending, startAnnualTransition] = useTransition();
  const year = parseInt(selectedMonth.slice(0, 4), 10);

  function handleMonthlyEmail() {
    startMonthlyTransition(async () => {
      const result = await emailMonthlyReport(selectedMonth);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message ?? `Monthly report sent for ${monthLabel}`);
      }
    });
  }

  function handleAnnualEmail() {
    startAnnualTransition(async () => {
      const result = await emailAnnualStatement(year);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(result.message ?? `Annual statement sent for ${year}`);
      }
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleMonthlyEmail}
        disabled={monthlyPending || annualPending}
      >
        <Mail className="mr-2 h-4 w-4" />
        {monthlyPending ? "Sending..." : "Email Monthly Report"}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleAnnualEmail}
        disabled={monthlyPending || annualPending}
      >
        <FileText className="mr-2 h-4 w-4" />
        {annualPending ? "Sending..." : `Email ${year} Statement (PDF)`}
      </Button>
    </div>
  );
}
