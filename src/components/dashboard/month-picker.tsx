"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { MonthInput } from "@/components/ui/month-input";
import { Label } from "@/components/ui/label";
import { getCurrentMonth } from "@/lib/params";

type MonthPickerProps = {
  basePath?: string;
};

export function MonthPicker({ basePath = "/" }: MonthPickerProps) {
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
    router.push(`${basePath}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="month-picker" className="sr-only">
        Month
      </Label>
      <MonthInput id="month-picker" value={value} onChange={handleChange} />
    </div>
  );
}
