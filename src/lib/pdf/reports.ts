import PDFDocument from "pdfkit";

type PdfTableRow = string[];

function drawTable(
  doc: PDFKit.PDFDocument,
  headers: PdfTableRow,
  rows: PdfTableRow[],
  startY: number,
) {
  const colWidths = [120, 100, 100, 100, 80];
  let y = startY;
  const rowHeight = 22;

  doc.fontSize(10).font("Helvetica-Bold");
  headers.forEach((cell, i) => {
    doc.text(cell, 50 + colWidths.slice(0, i).reduce((a, b) => a + b, 0), y, {
      width: colWidths[i],
    });
  });
  y += rowHeight;

  doc.font("Helvetica").fontSize(9);
  rows.forEach((row) => {
    if (y > 750) {
      doc.addPage();
      y = 50;
    }
    row.forEach((cell, i) => {
      doc.text(cell, 50 + colWidths.slice(0, i).reduce((a, b) => a + b, 0), y, {
        width: colWidths[i],
      });
    });
    y += rowHeight;
  });

  return y;
}

export async function generateAnnualStatementPdf(data: {
  accountName: string;
  currency: string;
  year: number;
  months: Array<{
    monthLabel: string;
    income: string;
    expenses: string;
    net: string;
    transactions: number;
  }>;
  totals: {
    income: string;
    expenses: string;
    net: string;
    transactions: number;
  };
  generatedAt: string;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(22).font("Helvetica-Bold").text("CoinKeeper", { align: "center" });
    doc.moveDown(0.3);
    doc.fontSize(16).text(`Annual Financial Statement — ${data.year}`, {
      align: "center",
    });
    doc.moveDown(0.3);
    doc
      .fontSize(10)
      .font("Helvetica")
      .fillColor("#555555")
      .text(`${data.accountName} · Generated ${data.generatedAt}`, {
        align: "center",
      });
    doc.fillColor("#000000");
    doc.moveDown(1.5);

    doc.fontSize(12).font("Helvetica-Bold").text("12-Month Summary");
    doc.moveDown(0.5);

    drawTable(
      doc,
      ["Month", "Income", "Expenses", "Net", "Txns"],
      data.months.map((m) => [
        m.monthLabel,
        m.income,
        m.expenses,
        m.net,
        String(m.transactions),
      ]),
      doc.y,
    );

    doc.moveDown(1);
    doc.fontSize(12).font("Helvetica-Bold").text("Year Totals");
    doc.moveDown(0.3);
    doc.fontSize(10).font("Helvetica");
    doc.text(`Total Income: ${data.totals.income}`);
    doc.text(`Total Expenses: ${data.totals.expenses}`);
    doc.text(`Net: ${data.totals.net}`);
    doc.text(`Total Transactions: ${data.totals.transactions}`);

    doc.end();
  });
}

export async function generateMonthlyReportPdf(data: {
  accountName: string;
  monthLabel: string;
  currency: string;
  overview: {
    openingBalance: string;
    income: string;
    expenses: string;
    net: string;
    closingBalance: string;
  };
  incomeLines: Array<{ name: string; amount: string }>;
  expenseLines: Array<{ name: string; amount: string }>;
  ledgerSample: Array<{
    date: string;
    description: string;
    income: string;
    expense: string;
    balance: string;
  }>;
  generatedAt: string;
}): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    doc.fontSize(22).font("Helvetica-Bold").text("CoinKeeper", { align: "center" });
    doc.moveDown(0.3);
    doc.fontSize(16).text(`Monthly Report — ${data.monthLabel}`, { align: "center" });
    doc.moveDown(0.3);
    doc
      .fontSize(10)
      .font("Helvetica")
      .fillColor("#555555")
      .text(`${data.accountName} · Generated ${data.generatedAt}`, {
        align: "center",
      });
    doc.fillColor("#000000");
    doc.moveDown(1.5);

    doc.fontSize(12).font("Helvetica-Bold").text("Overview");
    doc.moveDown(0.3);
    doc.fontSize(10).font("Helvetica");
    doc.text(`Opening Balance: ${data.overview.openingBalance}`);
    doc.text(`Income: ${data.overview.income}`);
    doc.text(`Expenses: ${data.overview.expenses}`);
    doc.text(`Net: ${data.overview.net}`);
    doc.text(`Closing Balance: ${data.overview.closingBalance}`);
    doc.moveDown(1);

    doc.fontSize(12).font("Helvetica-Bold").text("Income by Category");
    doc.moveDown(0.3);
    doc.fontSize(10).font("Helvetica");
    if (data.incomeLines.length === 0) {
      doc.text("No income recorded.");
    } else {
      data.incomeLines.forEach((line) => {
        doc.text(`${line.name}: ${line.amount}`);
      });
    }
    doc.moveDown(1);

    doc.fontSize(12).font("Helvetica-Bold").text("Expenses by Category");
    doc.moveDown(0.3);
    doc.fontSize(10).font("Helvetica");
    if (data.expenseLines.length === 0) {
      doc.text("No expenses recorded.");
    } else {
      data.expenseLines.forEach((line) => {
        doc.text(`${line.name}: ${line.amount}`);
      });
    }

    if (data.ledgerSample.length > 0) {
      doc.moveDown(1);
      doc.fontSize(12).font("Helvetica-Bold").text("Recent Transactions");
      doc.moveDown(0.5);
      drawTable(
        doc,
        ["Date", "Description", "Income", "Expense", "Balance"],
        data.ledgerSample.map((r) => [
          r.date,
          r.description.slice(0, 18),
          r.income,
          r.expense,
          r.balance,
        ]),
        doc.y,
      );
    }

    doc.end();
  });
}
