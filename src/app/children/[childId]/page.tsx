import { notFound } from "next/navigation";

import { ChildAccountClient } from "@/components/ChildAccountClient";
import { demoAccounts, demoTransactions } from "@/lib/demo-data";

export default async function ChildAccountPage({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  const account = demoAccounts.find((candidate) => candidate.id === childId);
  if (!account) notFound();

  return <ChildAccountClient account={account} initialTransactions={demoTransactions} />;
}
