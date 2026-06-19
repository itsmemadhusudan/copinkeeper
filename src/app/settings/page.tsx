import { AppShell } from "@/components/layout/app-shell";
import { Header } from "@/components/layout/header";
import { CategoryManager } from "@/components/settings/category-manager";
import { SettingsForms } from "@/components/settings/settings-forms";
import { EmailSettingsCard } from "@/components/settings/email-settings-card";
import { getCategories } from "@/lib/actions/categories";
import { getAccount } from "@/lib/actions/transactions";

export default async function SettingsPage() {
  const [account, categories] = await Promise.all([
    getAccount(),
    getCategories(),
  ]);

  return (
    <AppShell>
      <Header title="Settings" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <SettingsForms account={account} />
        <EmailSettingsCard />
        <CategoryManager categories={categories} />
      </main>
    </AppShell>
  );
}
