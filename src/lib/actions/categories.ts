"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";
import { categorySchema } from "@/lib/validations";
import { revalidateApp } from "@/lib/revalidate";
import type { TransactionType } from "@/generated/prisma/client";

export async function getCategories(type?: TransactionType) {
  await requireAuth();
  return prisma.category.findMany({
    where: type ? { type } : undefined,
    orderBy: { name: "asc" },
  });
}

export async function createCategory(formData: FormData) {
  await requireAuth();

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    color: formData.get("color") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const existing = await prisma.category.findFirst({
    where: { name: parsed.data.name, type: parsed.data.type },
  });

  if (existing) {
    return { error: "Category already exists" };
  }

  await prisma.category.create({ data: parsed.data });
  revalidateApp();
  return { success: true };
}

export async function updateCategory(id: string, formData: FormData) {
  await requireAuth();

  const parsed = categorySchema.safeParse({
    name: formData.get("name"),
    type: formData.get("type"),
    color: formData.get("color") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const existing = await prisma.category.findUnique({ where: { id } });
  if (!existing) {
    return { error: "Category not found" };
  }

  if (existing.type !== parsed.data.type) {
    const usageCount = await prisma.transaction.count({
      where: { categoryId: id },
    });
    if (usageCount > 0) {
      return {
        error: "Cannot change category type while transactions use it",
      };
    }
  }

  try {
    await prisma.category.update({
      where: { id },
      data: parsed.data,
    });
  } catch {
    return { error: "Failed to update category" };
  }

  revalidateApp();
  return { success: true };
}

export async function deleteCategory(id: string) {
  await requireAuth();

  const usageCount = await prisma.transaction.count({
    where: { categoryId: id },
  });

  if (usageCount > 0) {
    return { error: "Cannot delete category that is in use" };
  }

  try {
    await prisma.category.delete({ where: { id } });
  } catch {
    return { error: "Failed to delete category" };
  }

  revalidateApp();
  return { success: true };
}
