"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { formatEmailLogType } from "@/lib/email/constants";
import type { EmailLogStats, EmailLogRow } from "@/lib/actions/email-logs";
import type { EmailLogStatus } from "@/generated/prisma/client";

const STATUS_FILTERS: Array<{ value: EmailLogStatus | "ALL"; label: string }> =
  [
    { value: "ALL", label: "All" },
    { value: "SENT", label: "Sent" },
    { value: "COMPLETED", label: "Completed" },
    { value: "SKIPPED", label: "Skipped" },
    { value: "FAILED", label: "Failed" },
  ];

function statusBadge(status: EmailLogStatus) {
  switch (status) {
    case "SENT":
      return (
        <Badge className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-400">
          Sent
        </Badge>
      );
    case "COMPLETED":
      return (
        <Badge className="bg-blue-600/15 text-blue-700 dark:text-blue-400">
          Completed
        </Badge>
      );
    case "SKIPPED":
      return <Badge variant="secondary">Skipped</Badge>;
    case "FAILED":
      return <Badge variant="destructive">Failed</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

type EmailLogsViewProps = {
  logs: EmailLogRow[];
  stats: EmailLogStats;
  page: number;
  totalPages: number;
  activeStatus?: string;
};

export function EmailLogsView({
  logs,
  stats,
  page,
  totalPages,
  activeStatus,
}: EmailLogsViewProps) {
  const searchParams = useSearchParams();

  function buildUrl(updates: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    return query ? `/email-logs?${query}` : "/email-logs";
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="Sent" value={stats.sent} accent="text-emerald-600" />
        <StatCard label="Completed" value={stats.completed} accent="text-blue-600" />
        <StatCard label="Skipped" value={stats.skipped} />
        <StatCard label="Failed" value={stats.failed} accent="text-destructive" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity log</CardTitle>
          <CardDescription>
            Every expense alert, report email, and scheduled send attempt
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((filter) => {
              const isActive =
                filter.value === "ALL"
                  ? !activeStatus
                  : activeStatus === filter.value;
              return (
                <Link
                  key={filter.value}
                  href={buildUrl({
                    status: filter.value === "ALL" ? undefined : filter.value,
                    page: undefined,
                  })}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm transition-colors",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:bg-muted",
                  )}
                >
                  {filter.label}
                </Link>
              );
            })}
          </div>

          {logs.length === 0 ? (
            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
              No email logs yet. Logs appear when expenses are recorded or reports
              are emailed.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Time</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Period</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Details</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {format(new Date(log.createdAt), "dd MMM yyyy, hh:mm a")}
                      </TableCell>
                      <TableCell>{formatEmailLogType(log.type)}</TableCell>
                      <TableCell>{log.period ?? "—"}</TableCell>
                      <TableCell>{statusBadge(log.status)}</TableCell>
                      <TableCell>{log.recipient ?? "—"}</TableCell>
                      <TableCell className="max-w-xs truncate">
                        {log.message ?? log.subject ?? "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                {page <= 1 ? (
                  <Button variant="outline" size="sm" disabled>
                    Previous
                  </Button>
                ) : (
                  <Link
                    href={buildUrl({ page: String(page - 1) })}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  >
                    Previous
                  </Link>
                )}
                {page >= totalPages ? (
                  <Button variant="outline" size="sm" disabled>
                    Next
                  </Button>
                ) : (
                  <Link
                    href={buildUrl({ page: String(page + 1) })}
                    className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                  >
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent?: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={cn("text-2xl font-semibold", accent)}>{value}</p>
      </CardContent>
    </Card>
  );
}
