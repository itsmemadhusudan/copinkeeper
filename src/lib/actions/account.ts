"use server";

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";
import { parseBalanceToSmallestUnit } from "@/lib/utils";
import { accountSchema, changePasswordSchema } from "@/lib/validations";
import { ensureAccount } from "@/lib/account";
import { revalidateApp } from "@/lib/revalidate";

export async function updateAccount(formData: FormData) {
  await requireAuth();

  const parsed = accountSchema.safeParse({
    name: formData.get("name"),
    initialBalance: formData.get("initialBalance"),
    currency: formData.get("currency"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const account = await ensureAccount();

  try {
    await prisma.account.update({
      where: { id: account.id },
      data: {
        name: parsed.data.name,
        initialBalance: parseBalanceToSmallestUnit(parsed.data.initialBalance),
        currency: parsed.data.currency.toUpperCase(),
      },
    });
  } catch {
    return { error: "Invalid opening balance" };
  }

  revalidateApp();
  return { success: true };
}

export async function changePassword(formData: FormData) {
  const session = await requireAuth();

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    return { error: "User not found" };
  }

  if (!user.passwordHash) {
    return {
      error: "You signed in with Google. Set a password by contacting support or use Google sign-in.",
    };
  }

  const isValid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.passwordHash,
  );

  if (!isValid) {
    return { error: "Current password is incorrect" };
  }

  const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash },
  });

  return { success: true };
}
