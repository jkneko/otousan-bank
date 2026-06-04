"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { TransactionForm } from "@/components/TransactionForm";
import { TransactionList } from "@/components/TransactionList";
import type { BankTransaction, ChildAccount } from "@/lib/domain";
import { calculateMonthlyInterestYen, calculateProjectedBalanceYen, calculateStatementRows, sumBalanceYen, sumInterestYen } from "@/lib/interest";
import { loadStoredTransactions, saveStoredTransactions } from "@/lib/local-bank-store";
import { formatBpsAsPercent, formatYen } from "@/lib/money";

export function ChildAccountClient({
  account,
  initialTransactions,
  isSupabaseMode = false,
}: {
  account: ChildAccount;
  initialTransactions: BankTransaction[];
  isSupabaseMode?: boolean;
}) {
  const [transactions, setTransactions] = useState(initialTransactions);

  useEffect(() => {
    if (!isSupabaseMode) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTransactions(loadStoredTransactions(initialTransactions));
    } else {
      setTransactions(initialTransactions);
    }
  }, [initialTransactions, isSupabaseMode]);

  function handleTransactionsChange(nextTransactions: BankTransaction[]) {
    if (!isSupabaseMode) {
      setTransactions(nextTransactions);
      saveStoredTransactions(nextTransactions);
    }
  }

  const rows = calculateStatementRows({ account, transactions });
  const balanceYen = sumBalanceYen(transactions, account.id);
  const interestYen = sumInterestYen(transactions, account.id);
  const nextInterestYen = calculateMonthlyInterestYen({
    balanceYen,
    annualInterestRateBps: account.annualInterestRateBps,
  });
  const oneYearProjectionYen = calculateProjectedBalanceYen({
    balanceYen,
    annualInterestRateBps: account.annualInterestRateBps,
    months: 12,
  });

  return (
    <main className="min-h-screen bg-[#faf8f5] px-6 py-12 text-stone-900 font-sans">
      <div className="mx-auto max-w-5xl">
        <nav className="flex items-center justify-between border-b border-stone-200 pb-6">
          <Link href="/dashboard" className="text-sm font-bold text-amber-800 hover:text-amber-950">
            ← ダッシュボード
          </Link>
          {isSupabaseMode && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              クラウドDB接続中
            </span>
          )}
        </nav>

        <section className="mt-8 border border-stone-200 bg-white p-8 rounded-xl">
          <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">{account.childName} のうちょう</p>
          <div className="mt-3 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-black text-stone-950">{account.accountName}</h1>
              <p className="mt-2 text-xs text-stone-500 font-medium">
                年利 {formatBpsAsPercent(account.annualInterestRateBps)}・月次複利（毎月自動計算）
              </p>
            </div>
            <div className="md:text-right">
              <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">げんざいのざんだか</p>
              <p className="text-4xl font-black text-stone-950 tabular-nums mt-1">{formatYen(balanceYen)}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 grid-cols-1 md:grid-cols-3 border-t border-stone-100 pt-6">
            <div>
              <p className="text-xs font-bold text-stone-400">これまでのごほうび利息</p>
              <p className="mt-1 text-xl font-bold text-emerald-700">+{formatYen(interestYen)}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-stone-400">つぎの月利見込み</p>
              <p className="mt-1 text-xl font-bold text-stone-600">+{formatYen(nextInterestYen)}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-stone-400">1ねんごの見込み額</p>
              <p className="mt-1 text-xl font-bold text-amber-900">{formatYen(oneYearProjectionYen)}</p>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <TransactionForm
            account={account}
            transactions={transactions}
            onTransactionsChange={handleTransactionsChange}
            isSupabaseMode={isSupabaseMode}
          />
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-black text-stone-950 mb-4">おりひき（記帳）履歴</h2>
          <TransactionList rows={rows} />
        </section>
      </div>
    </main>
  );
}
