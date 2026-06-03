import { DashboardClient } from "@/components/DashboardClient";
import { demoAccounts, demoTransactions } from "@/lib/demo-data";

export default function DashboardPage() {
  return <DashboardClient accounts={demoAccounts} initialTransactions={demoTransactions} />;
}
