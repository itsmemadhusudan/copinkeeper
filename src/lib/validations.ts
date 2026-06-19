import { z } from "zod";

export const transactionSchema = z.object({
  type: z.enum(["INCOME", "EXPENSE"]),
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  description: z.string().min(1, "Description is required").max(200),
  date: z.string().min(1, "Date is required"),
  categoryId: z.string().min(1, "Category is required"),
  notes: z.string().max(500).optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Name is required").max(50),
  type: z.enum(["INCOME", "EXPENSE"]),
  color: z.string().optional(),
});

export const accountSchema = z.object({
  name: z.string().min(1, "Account name is required").max(100),
  initialBalance: z.coerce.number(),
  currency: z
    .string()
    .length(3, "Use a 3-letter currency code (e.g. NPR)")
    .regex(/^[A-Za-z]{3}$/, "Invalid currency code"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type TransactionInput = z.infer<typeof transactionSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type AccountInput = z.infer<typeof accountSchema>;
