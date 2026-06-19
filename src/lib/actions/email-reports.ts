"use server";

import { requireAuth } from "@/lib/session";
import { format } from "date-fns";
import {
  sendAnnualStatementEmail,
  sendMonthlyReportEmail,
  getEmailConfigStatus,
} from "@/lib/email/reports-service";
import { parseMonthParam } from "@/lib/params";

export async function emailMonthlyReport(month?: string) {
  await requireAuth();
  const targetMonth = parseMonthParam(month);
  try {
    const result = await sendMonthlyReportEmail(targetMonth, { force: true });
    if ("skipped" in result && result.skipped) {
      return { error: result.message };
    }
    return {
      success: true,
      message: `Monthly report sent to ${result.sentTo}`,
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to send email",
    };
  }
}

export async function emailAnnualStatement(year?: number) {
  await requireAuth();
  try {
    const result = await sendAnnualStatementEmail(year);
    return {
      success: true,
      message: `Annual statement sent to ${result.sentTo}`,
    };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Failed to send email",
    };
  }
}

export async function getEmailStatus() {
  await requireAuth();
  return getEmailConfigStatus();
}

export async function emailCurrentMonthReport() {
  const month = format(new Date(), "yyyy-MM");
  return emailMonthlyReport(month);
}
