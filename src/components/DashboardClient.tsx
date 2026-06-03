"use client";

import { useEffect, useState } from "react";

import { AccountCard } from "@/components/AccountCard";
import type { BankTransaction, ChildAccount } from "@/lib/domain";
import { sumBalanceYen, sumInterestYen } from "@/lib/interest";
import {
  loadStoredTransactions,
  LOCAL_BANK_TRANSACTIONS_EVENT,
  resetStoredTransactions,
} from "@/lib/local-bank-store";
import { formatYen } from "@/lib/money";

export function DashboardClient({
  accounts,
  initialTransactions,
}: {
  accounts: ChildAccount[];
  initialTransactions: BankTransaction[];
}) {
  const [transactions, setTransactions] = useState(initialTransactions);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTransactions(loadStoredTransactions(initialTransactions));

    function handleTransactionsUpdated() {
      setTransactions(loadStoredTransactions(initialTransactions));
    }

    window.addEventListener(LOCAL_BANK_TRANSACTIONS_EVENT, handleTransactionsUpdated);
    window.addEventListener("storage", handleTransactionsUpdated);

    return () => {
      window.removeEventListener(LOCAL_BANK_TRANSACTIONS_EVENT, handleTransactionsUpdated);
      window.removeEventListener("storage", handleTransactionsUpdated);
    };
  }, [initialTransactions]);

  const totalBalanceYen = accounts.reduce(
    (sum, account) => sum + sumBalanceYen(transactions, account.id),
    0,
  );
  const totalInterestYen = accounts.reduce(
    (sum, account) => sum + sumInterestYen(transactions, account.id),
    0,
  );

  function handleReset() {
    resetStoredTransactions(initialTransactions);
    setTransactions(initialTransactions);
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-10 text-stone-950">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-amber-700">Parent Dashboard</p>
            <h1 className="mt-2 text-4xl font-black">お父さん銀行ダッシュボード</h1>
            <p className="mt-3 text-sm text-stone-500">
              入出金は各口座の通帳ページで記録できます。現在はブラウザ内保存です。
            </p>
          </div>
          <div className="rounded-3xl bg-white p-5 text-right shadow-sm">
            <p className="text-sm text-stone-500">総残高</p>
            <p className="text-3xl font-black">{formatYen(totalBalanceYen)}</p>
            <p className="mt-1 text-sm font-bold text-emerald-700">利息合計 +{formatYen(totalInterestYen)}</p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 rounded-full bg-stone-100 px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-200"
            >
              デモデータに戻す
            </button>
          </div>
        </div>

        <section className="mt-8 grid gap-5 md:grid-cols-2">
          {accounts.map((account) => (
            <AccountCard key={account.id} account={account} transactions={transactions} />
          ))}
        </section>
      </div>
    </main>
  );
}
