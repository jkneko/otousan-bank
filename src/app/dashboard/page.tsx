import { AccountCard } from "@/components/AccountCard";
import { demoAccounts, demoTransactions } from "@/lib/demo-data";
import { sumBalanceYen, sumInterestYen } from "@/lib/interest";
import { formatYen } from "@/lib/money";

export default function DashboardPage() {
  const totalBalanceYen = demoAccounts.reduce(
    (sum, account) => sum + sumBalanceYen(demoTransactions, account.id),
    0,
  );
  const totalInterestYen = demoAccounts.reduce(
    (sum, account) => sum + sumInterestYen(demoTransactions, account.id),
    0,
  );

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-10 text-stone-950">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-amber-700">Parent Dashboard</p>
            <h1 className="mt-2 text-4xl font-black">お父さん銀行ダッシュボード</h1>
          </div>
          <div className="rounded-3xl bg-white p-5 text-right shadow-sm">
            <p className="text-sm text-stone-500">総残高</p>
            <p className="text-3xl font-black">{formatYen(totalBalanceYen)}</p>
            <p className="mt-1 text-sm font-bold text-emerald-700">利息合計 +{formatYen(totalInterestYen)}</p>
          </div>
        </div>

        <section className="mt-8 grid gap-5 md:grid-cols-2">
          {demoAccounts.map((account) => (
            <AccountCard key={account.id} account={account} transactions={demoTransactions} />
          ))}
        </section>
      </div>
    </main>
  );
}
