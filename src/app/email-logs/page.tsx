import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { Header } from "@/components/layout/header";
import { EmailLogsView } from "@/components/email-logs/email-logs-view";
import { getEmailLogs } from "@/lib/actions/email-logs";
import { parsePageParam } from "@/lib/params";

type EmailLogsPageProps = {
  searchParams: Promise<{ status?: string; page?: string }>;
};

export default async function EmailLogsPage({
  searchParams,
}: EmailLogsPageProps) {
  const params = await searchParams;
  const page = parsePageParam(params.page);
  const { logs, stats, totalPages } = await getEmailLogs({
    status: params.status,
    page,
  });

  return (
    <AppShell>
      <Header title="Email Logs" />
      <main className="flex-1 p-4 md:p-6">
        <Suspense
          fallback={<div className="h-64 animate-pulse rounded-lg bg-muted" />}
        >
          <EmailLogsView
            logs={logs}
            stats={stats}
            page={page}
            totalPages={totalPages}
            activeStatus={params.status}
          />
        </Suspense>
      </main>
    </AppShell>
  );
}
