import { getChildAccounts, getTransactions } from "@/lib/supabase/data";
import { demoAccounts, demoTransactions } from "@/lib/demo-data";
import { ChildAccountClient } from "@/components/ChildAccountClient";
import { processAutomaticInterest } from "@/lib/supabase/interest-scheduler";
import { notFound } from "next/navigation";

export default async function ChildAccountPage({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;

  const isSupabaseConfigured = !!process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (isSupabaseConfigured) {
    // Access trigger: Calculate and run missing monthly interest runs automatically!
    try {
      await processAutomaticInterest(childId);
    } catch (err) {
      console.error("Automatic interest accrue failed:", err);
    }

    const rawAccounts = await getChildAccounts();
    const account = rawAccounts.find((a) => a.id === childId) || demoAccounts.find((a) => a.id === childId);
    if (!account) notFound();

    const transactions = await getTransactions(account.id);
    const activeTransactions = transactions.length > 0 ? transactions : demoTransactions.filter(t => t.accountId === account.id);

    return (
      <ChildAccountClient
        account={account}
        initialTransactions={activeTransactions}
        isSupabaseMode={true}
      />
    );
  }

  // Local storage mode wrapper
  const account = demoAccounts.find((candidate) => candidate.id === childId);
  if (!account) notFound();

  return <ChildAccountClient account={account} initialTransactions={demoTransactions} isSupabaseMode={false} />;
}
