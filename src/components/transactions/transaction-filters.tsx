"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Label } from "@/components/ui/label";
import { MonthInput } from "@/components/ui/month-input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { getCurrentMonth } from "@/lib/params";
import type { Category } from "@/generated/prisma/client";

type TransactionFiltersProps = {
  categories: Category[];
};

export function TransactionFilters({ categories }: TransactionFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(searchParams.get("search") ?? "");

  const allMonths = searchParams.get("month") === "all";
  const monthValue = allMonths
    ? getCurrentMonth()
    : (searchParams.get("month") ?? getCurrentMonth());
  const typeValue = searchParams.get("type") ?? "all";
  const categoryValue = searchParams.get("categoryId") ?? "all";

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    params.delete("page");
    router.push(`/transactions?${params.toString()}`);
  }

  useEffect(() => {
    const timeout = setTimeout(() => {
      const current = searchParams.get("search") ?? "";
      if (search !== current) {
        updateParam("search", search);
      }
    }, 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="space-y-2">
        <Label htmlFor="month">Month</Label>
        <div className="flex gap-2">
          <MonthInput
            id="month"
            value={monthValue}
            onChange={(v) => updateParam("month", v)}
            className="h-8 min-w-0 flex-1 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm"
          />
          <Button
            type="button"
            variant={allMonths ? "default" : "outline"}
            size="sm"
            onClick={() =>
              updateParam("month", allMonths ? getCurrentMonth() : "all")
            }
          >
            All
          </Button>
        </div>
      </div>
      <div className="space-y-2">
        <Label>Type</Label>
        <Select
          value={typeValue}
          onValueChange={(v) =>
            updateParam("type", !v || v === "all" ? "" : v)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="All types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All types</SelectItem>
            <SelectItem value="INCOME">Income</SelectItem>
            <SelectItem value="EXPENSE">Expense</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label>Category</Label>
        <Select
          value={categoryValue}
          onValueChange={(v) =>
            updateParam("categoryId", !v || v === "all" ? "" : v)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name} ({cat.type === "INCOME" ? "Income" : "Expense"})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="search">Search</Label>
        <Input
          id="search"
          placeholder="Search description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
    </div>
  );
}
