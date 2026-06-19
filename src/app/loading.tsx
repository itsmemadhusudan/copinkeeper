import { AppShell } from "@/components/layout/app-shell";
import { Header } from "@/components/layout/header";

export default function Loading() {
  return (
    <AppShell>
      <Header title="Loading..." />
      <main className="flex flex-1 items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading your data...</p>
        </div>
      </main>
    </AppShell>
  );
}
