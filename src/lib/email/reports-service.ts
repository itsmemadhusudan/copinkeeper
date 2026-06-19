import { format } from "date-fns";
import { sendEmail, isEmailConfigured, getReportRecipient, getEmailSetupStatus } from "@/lib/email/mailer";
import {
  EMAIL_LOG_TYPE,
  recordEmailLog,
  wasEmailDelivered,
} from "@/lib/email/log";
import {
  generateAnnualStatementPdf,
  generateMonthlyReportPdf,
} from "@/lib/pdf/reports";
import { formatCurrency } from "@/lib/utils";
import {
  fetchIncomeStatement,
  fetchLedger,
  fetchReportsOverview,
  fetchYearMonthlyReports,
} from "@/lib/reports/internal-data";

export async function sendExpenseCreatedEmail(transaction: {
  id: string;
  description: string;
  amount: number;
  date: Date;
  categoryName: string;
  currency: string;
}) {
  const period = transaction.id;
  const amount = formatCurrency(transaction.amount, transaction.currency);
  const subject = `CoinKeeper — New expense: ${amount}`;

  if (!(await isEmailConfigured())) {
    await recordEmailLog({
      type: EMAIL_LOG_TYPE.EXPENSE,
      period,
      status: "SKIPPED",
      subject,
      message: "SMTP not configured",
    });
    return;
  }

  if (await wasEmailDelivered(EMAIL_LOG_TYPE.EXPENSE, period)) {
    await recordEmailLog({
      type: EMAIL_LOG_TYPE.EXPENSE,
      period,
      status: "SKIPPED",
      subject,
      message: "Already sent for this expense",
    });
    return;
  }

  const to = getReportRecipient();
  const dateStr = format(new Date(transaction.date), "dd MMM yyyy");

  try {
    await sendEmail({
      subject,
      html: `
        <div style="font-family:sans-serif;max-width:520px">
          <h2 style="color:#10b981">New Expense Recorded</h2>
          <p><strong>Amount:</strong> ${amount}</p>
          <p><strong>Description:</strong> ${transaction.description}</p>
          <p><strong>Category:</strong> ${transaction.categoryName}</p>
          <p><strong>Date:</strong> ${dateStr}</p>
          <p style="color:#64748b;font-size:13px">Sent from your CoinKeeper app.</p>
        </div>
      `,
      text: `New expense: ${amount} — ${transaction.description} (${transaction.categoryName}) on ${dateStr}`,
    });

    await recordEmailLog({
      type: EMAIL_LOG_TYPE.EXPENSE,
      period,
      status: "SENT",
      subject,
      recipient: to,
      message: transaction.description,
    });
  } catch (error) {
    await recordEmailLog({
      type: EMAIL_LOG_TYPE.EXPENSE,
      period,
      status: "FAILED",
      subject,
      recipient: to,
      message: error instanceof Error ? error.message : "Failed to send email",
    });
  }
}

export async function sendMonthlyReportEmail(
  month: string,
  options?: { force?: boolean; scheduled?: boolean },
) {
  const subject = `CoinKeeper — Monthly Report ${month}`;

  if (!(await isEmailConfigured())) {
    await recordEmailLog({
      type: EMAIL_LOG_TYPE.MONTHLY,
      period: month,
      status: "SKIPPED",
      subject,
      message: "SMTP not configured",
    });
    throw new Error(
      "Email not configured. Add SMTP settings to .env (see README).",
    );
  }

  if (!options?.force && (await wasEmailDelivered(EMAIL_LOG_TYPE.MONTHLY, month))) {
    await recordEmailLog({
      type: EMAIL_LOG_TYPE.MONTHLY,
      period: month,
      status: "SKIPPED",
      subject,
      message: "Monthly report already sent for this period",
    });
    return { skipped: true, message: "Monthly report already sent for this period" };
  }

  const to = getReportRecipient();

  try {
    const [overview, ledger, incomeStatement] = await Promise.all([
      fetchReportsOverview(month),
      fetchLedger(month),
      fetchIncomeStatement(month),
    ]);

    const generatedAt = format(new Date(), "dd MMM yyyy, hh:mm a");
    const pdf = await generateMonthlyReportPdf({
      accountName: overview.accountName,
      monthLabel: overview.monthLabel,
      currency: overview.currency,
      overview: {
        openingBalance: formatCurrency(ledger.openingBalance, overview.currency),
        income: formatCurrency(overview.thisMonthIncome, overview.currency),
        expenses: formatCurrency(overview.thisMonthExpenses, overview.currency),
        net: formatCurrency(overview.thisMonthNet, overview.currency),
        closingBalance: formatCurrency(ledger.closingBalance, overview.currency),
      },
      incomeLines: incomeStatement.incomeByCategory.map((c) => ({
        name: c.categoryName,
        amount: formatCurrency(c.amount, overview.currency),
      })),
      expenseLines: incomeStatement.expenseByCategory.map((c) => ({
        name: c.categoryName,
        amount: formatCurrency(c.amount, overview.currency),
      })),
      ledgerSample: ledger.entries.slice(0, 25).map((e) => ({
        date: format(new Date(e.date), "dd/MM/yy"),
        description: e.description,
        income: e.type === "INCOME" ? formatCurrency(e.amount, overview.currency) : "—",
        expense: e.type === "EXPENSE" ? formatCurrency(e.amount, overview.currency) : "—",
        balance: formatCurrency(e.runningBalance, overview.currency),
      })),
      generatedAt,
    });

    const reportSubject = `CoinKeeper — Monthly Report ${overview.monthLabel}`;

    await sendEmail({
      subject: reportSubject,
      html: `
        <div style="font-family:sans-serif;max-width:520px">
          <h2 style="color:#10b981">Monthly Report — ${overview.monthLabel}</h2>
          <p><strong>Income:</strong> ${formatCurrency(overview.thisMonthIncome, overview.currency)}</p>
          <p><strong>Expenses:</strong> ${formatCurrency(overview.thisMonthExpenses, overview.currency)}</p>
          <p><strong>Net:</strong> ${formatCurrency(overview.thisMonthNet, overview.currency)}</p>
          <p><strong>Closing Balance:</strong> ${formatCurrency(ledger.closingBalance, overview.currency)}</p>
          <p style="color:#64748b;font-size:13px">Full report attached as PDF.</p>
        </div>
      `,
      attachments: [
        {
          filename: `coinkeeper-monthly-${month}.pdf`,
          content: pdf,
        },
      ],
    });

    await recordEmailLog({
      type: EMAIL_LOG_TYPE.MONTHLY,
      period: month,
      status: options?.scheduled ? "COMPLETED" : "SENT",
      subject: reportSubject,
      recipient: to,
      message: overview.monthLabel,
    });

    return { success: true, sentTo: to };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send email";
    await recordEmailLog({
      type: EMAIL_LOG_TYPE.MONTHLY,
      period: month,
      status: "FAILED",
      subject,
      recipient: to,
      message,
    });
    throw error instanceof Error ? error : new Error(message);
  }
}

export async function sendAnnualStatementEmail(year?: number) {
  const targetYear = year ?? new Date().getFullYear();
  const period = String(targetYear);
  const subject = `CoinKeeper — Annual Statement ${targetYear}`;

  if (!(await isEmailConfigured())) {
    await recordEmailLog({
      type: EMAIL_LOG_TYPE.ANNUAL,
      period,
      status: "SKIPPED",
      subject,
      message: "SMTP not configured",
    });
    throw new Error(
      "Email not configured. Add SMTP settings to .env (see README).",
    );
  }

  const to = getReportRecipient();

  try {
    const yearRows = await fetchYearMonthlyReports(targetYear);
    const rowsWithData = yearRows.filter((r) => r.transactionCount > 0);

    if (rowsWithData.length === 0) {
      await recordEmailLog({
        type: EMAIL_LOG_TYPE.ANNUAL,
        period,
        status: "SKIPPED",
        subject,
        message: `No transaction data found for ${targetYear}`,
      });
      throw new Error(`No transaction data found for ${targetYear}`);
    }

    const account = await fetchReportsOverview(format(new Date(), "yyyy-MM"));
    const currency = account.currency;

    const totals = rowsWithData.reduce(
      (acc, r) => ({
        income: acc.income + r.income,
        expenses: acc.expenses + r.expenses,
        net: acc.net + r.net,
        transactions: acc.transactions + r.transactionCount,
      }),
      { income: 0, expenses: 0, net: 0, transactions: 0 },
    );

    const generatedAt = format(new Date(), "dd MMM yyyy, hh:mm a");
    const pdf = await generateAnnualStatementPdf({
      accountName: account.accountName,
      currency,
      year: targetYear,
      months: yearRows.map((r) => ({
        monthLabel: r.monthLabel,
        income: formatCurrency(r.income, currency),
        expenses: formatCurrency(r.expenses, currency),
        net: formatCurrency(r.net, currency),
        transactions: r.transactionCount,
      })),
      totals: {
        income: formatCurrency(totals.income, currency),
        expenses: formatCurrency(totals.expenses, currency),
        net: formatCurrency(totals.net, currency),
        transactions: totals.transactions,
      },
      generatedAt,
    });

    await sendEmail({
      subject,
      html: `
        <div style="font-family:sans-serif;max-width:520px">
          <h2 style="color:#10b981">Annual Statement — ${targetYear}</h2>
          <p><strong>Total Income:</strong> ${formatCurrency(totals.income, currency)}</p>
          <p><strong>Total Expenses:</strong> ${formatCurrency(totals.expenses, currency)}</p>
          <p><strong>Net:</strong> ${formatCurrency(totals.net, currency)}</p>
          <p style="color:#64748b;font-size:13px">Your full 12-month statement is attached as PDF.</p>
        </div>
      `,
      attachments: [
        {
          filename: `coinkeeper-annual-${targetYear}.pdf`,
          content: pdf,
        },
      ],
    });

    await recordEmailLog({
      type: EMAIL_LOG_TYPE.ANNUAL,
      period,
      status: "SENT",
      subject,
      recipient: to,
      message: `${targetYear} annual statement`,
    });

    return { success: true, sentTo: to };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.startsWith("No transaction data found")
    ) {
      throw error;
    }

    const message = error instanceof Error ? error.message : "Failed to send email";
    await recordEmailLog({
      type: EMAIL_LOG_TYPE.ANNUAL,
      period,
      status: "FAILED",
      subject,
      recipient: to,
      message,
    });
    throw error instanceof Error ? error : new Error(message);
  }
}

/** Auto-send previous month's report on the 1st–3rd of each month */
export async function trySendScheduledMonthEndReport() {
  if (!(await isEmailConfigured())) return null;

  const now = new Date();
  const day = now.getDate();

  if (day > 3) return null;

  const prevMonth = format(
    new Date(now.getFullYear(), now.getMonth() - 1, 1),
    "yyyy-MM",
  );

  if (await wasEmailDelivered(EMAIL_LOG_TYPE.MONTHLY, prevMonth)) return null;

  return sendMonthlyReportEmail(prevMonth, { scheduled: true });
}

export async function getEmailConfigStatus() {
  return getEmailSetupStatus();
}
