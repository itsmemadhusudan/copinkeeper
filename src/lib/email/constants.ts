export const EMAIL_LOG_TYPE = {
  EXPENSE: "EXPENSE_NOTIFY",
  MONTHLY: "MONTHLY",
  ANNUAL: "ANNUAL",
} as const;

export function formatEmailLogType(type: string): string {
  switch (type) {
    case EMAIL_LOG_TYPE.EXPENSE:
      return "Expense alert";
    case EMAIL_LOG_TYPE.MONTHLY:
      return "Monthly report";
    case EMAIL_LOG_TYPE.ANNUAL:
      return "Annual statement";
    default:
      return type;
  }
}
