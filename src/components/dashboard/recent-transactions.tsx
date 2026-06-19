"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { deleteTransaction } from "@/lib/actions/transactions";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { TransactionFormDialog } from "@/components/transactions/transaction-form-dialog";
import type { Category, Transaction } from "@/generated/prisma/client";

type TransactionWithCategory = Transaction & { category: Category };

type RecentTransactionsProps = {
  transactions: TransactionWithCategory[];
  categories: Category[];
  currency: string;
  showActions?: boolean;
  emptyMessage?: string;
};

export function RecentTransactions({
  transactions,
  categories,
  currency,
  showActions = true,
  emptyMessage = "No transactions yet. Add your first income or expense.",
}: RecentTransactionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTransaction, setEditTransaction] =
    useState<TransactionWithCategory | null>(null);
  const [addType, setAddType] = useState<"INCOME" | "EXPENSE" | null>(null);

  function handleDelete() {
    if (!deleteId) return;
    startTransition(async () => {
      const result = await deleteTransaction(deleteId);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Transaction deleted");
      }
      setDeleteId(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {showActions && (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setAddType("INCOME")}>
            <Plus className="mr-1 h-4 w-4" />
            Add Income
          </Button>
          <Button size="sm" variant="outline" onClick={() => setAddType("EXPENSE")}>
            <Plus className="mr-1 h-4 w-4" />
            Add Expense
          </Button>
        </div>
      )}

      {transactions.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                {showActions && <TableHead className="w-24" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="whitespace-nowrap">
                    {format(new Date(tx.date), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">{tx.description}</div>
                    {tx.notes && (
                      <div className="text-xs text-muted-foreground">{tx.notes}</div>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary">{tx.category.name}</Badge>
                  </TableCell>
                  <TableCell
                    className={`text-right font-medium ${tx.type === "INCOME" ? "text-green-600" : "text-red-600"}`}
                  >
                    {tx.type === "INCOME" ? "+" : "−"}
                    {formatCurrency(tx.amount, currency)}
                  </TableCell>
                  {showActions && (
                    <TableCell>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => setEditTransaction(tx)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => setDeleteId(tx.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <TransactionFormDialog
        open={addType !== null}
        onOpenChange={(open) => !open && setAddType(null)}
        type={addType ?? "EXPENSE"}
        categories={categories}
      />

      <TransactionFormDialog
        open={editTransaction !== null}
        onOpenChange={(open) => !open && setEditTransaction(null)}
        transaction={editTransaction ?? undefined}
        categories={categories}
      />

      <AlertDialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete transaction?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isPending}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
