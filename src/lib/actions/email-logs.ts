"use server";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/session";
import type { EmailLogStatus } from "@/generated/prisma/client";

export type EmailLogRow = {
  id: string;
  type: string;
  period: string | null;
  status: EmailLogStatus;
  subject: string | null;
  recipient: string | null;
  message: string | null;
  createdAt: Date;
};

export type EmailLogStats = {
  sent: number;
  skipped: number;
  failed: number;
  completed: number;
  total: number;
};

export type EmailLogsResult = {
  logs: EmailLogRow[];
  stats: EmailLogStats;
  page: number;
  totalPages: number;
  total: number;
};

const VALID_STATUSES: EmailLogStatus[] = [
  "SENT",
  "SKIPPED",
  "FAILED",
  "COMPLETED",
];

function parseStatusParam(status?: string): EmailLogStatus | undefined {
  if (!status) return undefined;
  return VALID_STATUSES.includes(status as EmailLogStatus)
    ? (status as EmailLogStatus)
    : undefined;
}

export async function getEmailLogs(options: {
  status?: string;
  page?: number;
  pageSize?: number;
} = {}): Promise<EmailLogsResult> {
  await requireAuth();

  const page = Math.max(1, options.page ?? 1);
  const pageSize = options.pageSize ?? 25;
  const skip = (page - 1) * pageSize;
  const status = parseStatusParam(options.status);

  const where = status ? { status } : {};

  const [logs, total, grouped] = await Promise.all([
    prisma.emailLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pageSize,
    }),
    prisma.emailLog.count({ where }),
    prisma.emailLog.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
  ]);

  const counts = Object.fromEntries(
    grouped.map((g) => [g.status, g._count.status]),
  ) as Record<string, number>;

  return {
    logs,
    stats: {
      sent: counts.SENT ?? 0,
      skipped: counts.SKIPPED ?? 0,
      failed: counts.FAILED ?? 0,
      completed: counts.COMPLETED ?? 0,
      total: Object.values(counts).reduce((sum, n) => sum + n, 0),
    },
    page,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    total,
  };
}
