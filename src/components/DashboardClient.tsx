"use client";

import { useEffect, useState } from "react";

import { logoutAction } from "@/lib/supabase/auth-actions";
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
  isSupabaseMode = false,
}: {
  accounts: ChildAccount[];
  initialTransactions: BankTransaction[];
  isSupabaseMode?: boolean;
}) {
  const [transactions, setTransactions] = useState(initialTransactions);

  useEffect(() => {
    if (!isSupabaseMode) {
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
    } else {
      setTransactions(initialTransactions);
    }
  }, [initialTransactions, isSupabaseMode]);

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
    <main className="min-h-screen bg-[#faf8f5] px-6 py-12 text-stone-900 font-sans">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-col gap-6 border-b border-stone-200 pb-8 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-stone-950">お父さん銀行</h1>
            <p className="mt-2 text-sm text-stone-500 font-medium">
              {isSupabaseMode
                ? "保護されたクラウドデータベースで安全に管理中"
                : "ブラウザ一時保存モード（デモ動作中）"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {isSupabaseMode && (
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-600 hover:bg-stone-50"
                >
                  ログアウト
                </button>
              </form>
            )}
            {!isSupabaseMode && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-600 hover:bg-stone-50"
              >
                デモデータに戻す
              </button>
            )}
          </div>
        </header>

        <section className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="border border-stone-200 bg-white p-6 rounded-xl">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">総お預かり残高</p>
            <p className="mt-2 text-3xl font-black text-stone-950 tabular-nums">{formatYen(totalBalanceYen)}</p>
          </div>
          <div className="border border-stone-200 bg-white p-6 rounded-xl">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">これまで付与した利息</p>
            <p className="mt-2 text-3xl font-black text-emerald-800 tabular-nums">+{formatYen(totalInterestYen)}</p>
          </div>
          <div className="border border-stone-200 bg-white p-6 rounded-xl flex flex-col justify-center">
            <p className="text-xs font-medium leading-relaxed text-stone-500">
              各うちょう（通帳）ページを開くと、未付与のごほうび利息が
              <strong> 自動的に計算され追加（複利付与）</strong>されます。
            </p>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-black text-stone-950 mb-4">お取引口座（うちょう）一覧</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {accounts.map((account) => (
              <AccountCard key={account.id} account={account} transactions={transactions} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
