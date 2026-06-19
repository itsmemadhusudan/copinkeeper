"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, useEffect } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  createTransaction,
  updateTransaction,
} from "@/lib/actions/transactions";
import { amountInputFromSmallestUnit } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Category, Transaction } from "@/generated/prisma/client";

type TransactionFormDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  type?: "INCOME" | "EXPENSE";
  transaction?: Transaction;
  categories: Category[];
};

export function TransactionFormDialog({
  open,
  onOpenChange,
  type: defaultType = "EXPENSE",
  transaction,
  categories,
}: TransactionFormDialogProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const isEdit = !!transaction;

  const [type, setType] = useState<"INCOME" | "EXPENSE">(
    transaction?.type ?? defaultType,
  );
  const [amount, setAmount] = useState(
    transaction ? amountInputFromSmallestUnit(transaction.amount) : "",
  );
  const [description, setDescription] = useState(transaction?.description ?? "");
  const [date, setDate] = useState(
    transaction
      ? format(new Date(transaction.date), "yyyy-MM-dd")
      : format(new Date(), "yyyy-MM-dd"),
  );
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? "");
  const [notes, setNotes] = useState(transaction?.notes ?? "");

  useEffect(() => {
    if (open) {
      setType(transaction?.type ?? defaultType);
      setAmount(
        transaction ? amountInputFromSmallestUnit(transaction.amount) : "",
      );
      setDescription(transaction?.description ?? "");
      setDate(
        transaction
          ? format(new Date(transaction.date), "yyyy-MM-dd")
          : format(new Date(), "yyyy-MM-dd"),
      );
      setCategoryId(transaction?.categoryId ?? "");
      setNotes(transaction?.notes ?? "");
    }
  }, [open, transaction, defaultType]);

  const filteredCategories = categories.filter((c) => c.type === type);

  useEffect(() => {
    if (
      categoryId &&
      !filteredCategories.some((c) => c.id === categoryId)
    ) {
      setCategoryId(filteredCategories[0]?.id ?? "");
    }
  }, [type, categoryId, filteredCategories]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!categoryId) {
      toast.error(`Add a ${type === "INCOME" ? "income" : "expense"} category in Settings first`);
      return;
    }
    const formData = new FormData();
    formData.set("type", type);
    formData.set("amount", amount);
    formData.set("description", description);
    formData.set("date", date);
    formData.set("categoryId", categoryId);
    if (notes) formData.set("notes", notes);

    startTransition(async () => {
      const result = isEdit
        ? await updateTransaction(transaction!.id, formData)
        : await createTransaction(formData);

      if (result.error) {
        toast.error(result.error);
        return;
      }

      toast.success(isEdit ? "Transaction updated" : "Transaction created");
      onOpenChange(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? "Edit" : "Add"}{" "}
            {type === "INCOME" ? "Income" : "Expense"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isEdit && (
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as "INCOME" | "EXPENSE")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="INCOME">Income</SelectItem>
                  <SelectItem value="EXPENSE">Expense</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was this for?"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Category</Label>
            {filteredCategories.length === 0 ? (
              <p className="rounded-md border border-dashed px-3 py-2 text-sm text-muted-foreground">
                No {type === "INCOME" ? "income" : "expense"} categories yet.
                Add one in Settings.
              </p>
            ) : (
              <Select
                value={categoryId}
                onValueChange={(v) => v && setCategoryId(v)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {filteredCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Additional details..."
              rows={2}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || filteredCategories.length === 0}
            >
              {isPending ? "Saving..." : isEdit ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
