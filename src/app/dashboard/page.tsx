import { DashboardClient } from "@/components/DashboardClient";
import { demoAccounts, demoTransactions } from "@/lib/demo-data";
import { getChildAccounts, getTransactions } from "@/lib/supabase/data";
import { processAutomaticInterest } from "@/lib/supabase/interest-scheduler";

export default async function DashboardPage() {
  const isSupabaseConfigured = !!process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (isSupabaseConfigured) {
    const dbAccounts = await getChildAccounts();
    const activeAccounts = dbAccounts.length > 0 ? dbAccounts : demoAccounts;

    // Trigger auto interest calculations for each active account upon checking dashboard
    for (const acc of activeAccounts) {
      try {
        await processAutomaticInterest(acc.id);
      } catch (err) {
        console.error(`Auto interest skipped for account ${acc.id}:`, err);
      }
    }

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
