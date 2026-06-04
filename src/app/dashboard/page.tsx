import { DashboardClient } from "@/components/DashboardClient";
import { demoAccounts, demoTransactions } from "@/lib/demo-data";
import { getChildAccounts, getTransactions } from "@/lib/supabase/data";

export default async function DashboardPage() {
  const isSupabaseConfigured = !!process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (isSupabaseConfigured) {
    const dbAccounts = await getChildAccounts();
    const activeAccounts = dbAccounts.length > 0 ? dbAccounts : demoAccounts;

    const dbTransactions = await getTransactions();
    // If table is completely empty, fallback for seamless first visit preview
    const activeTransactions = dbTransactions.length > 0 ? dbTransactions : demoTransactions;

    return (
      <DashboardClient
        accounts={activeAccounts}
        initialTransactions={activeTransactions}
        isSupabaseMode={true}
      />
    );
  }

  return (
    <DashboardClient
      accounts={demoAccounts}
      initialTransactions={demoTransactions}
      isSupabaseMode={false}
    />
  );
}
