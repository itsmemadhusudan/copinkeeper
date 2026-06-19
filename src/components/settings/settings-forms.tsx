"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updateAccount, changePassword } from "@/lib/actions/account";
import { amountInputFromSmallestUnit } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Account } from "@/generated/prisma/client";

type SettingsFormsProps = {
  account: Account;
};

export function SettingsForms({ account }: SettingsFormsProps) {
  const router = useRouter();
  const [accountPending, startAccountTransition] = useTransition();
  const [passwordPending, startPasswordTransition] = useTransition();

  function handleAccountSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    startAccountTransition(async () => {
      const result = await updateAccount(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Account settings updated");
        router.refresh();
      }
    });
  }

  function handlePasswordSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    startPasswordTransition(async () => {
      const result = await changePassword(formData);
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Password changed successfully");
        form.reset();
      }
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            Set your opening balance — the amount in your bank when you started
            tracking. Changes apply immediately across dashboard and reports.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            key={`${account.id}-${account.initialBalance}-${account.currency}-${account.name}`}
            onSubmit={handleAccountSubmit}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="name">Account Name</Label>
              <Input
                id="name"
                name="name"
                defaultValue={account.name}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="initialBalance">Opening Balance</Label>
              <Input
                id="initialBalance"
                name="initialBalance"
                type="number"
                step="0.01"
                defaultValue={amountInputFromSmallestUnit(account.initialBalance)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="currency">Currency Code</Label>
              <Input
                id="currency"
                name="currency"
                defaultValue={account.currency}
                maxLength={3}
                placeholder="NPR"
                required
              />
            </div>
            <Button type="submit" disabled={accountPending}>
              {accountPending ? "Saving..." : "Save Account Settings"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Change Password</CardTitle>
          <CardDescription>
            Update your login password (stored securely in the database)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                required
                autoComplete="current-password"
              />
            </div>
            <Separator />
            <div className="space-y-2">
              <Label htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
              />
            </div>
            <Button type="submit" disabled={passwordPending}>
              {passwordPending ? "Updating..." : "Change Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
