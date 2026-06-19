"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { MonthInput } from "@/components/ui/month-input";
import { Label } from "@/components/ui/label";
import { getCurrentMonth } from "@/lib/params";

export function ReportsMonthPicker() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const value = searchParams.get("month") ?? getCurrentMonth();

  function handleChange(next: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (next) {
      params.set("month", next);
    } else {
      params.delete("month");
    }
    router.push(`/reports?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="reports-month" className="sr-only">
        Report month
      </Label>
      <MonthInput id="reports-month" value={value} onChange={handleChange} />
    </div>
  );
}
