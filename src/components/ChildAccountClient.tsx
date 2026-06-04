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
  isSupabaseMode = false, // We will toggle this or detect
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
      // In Supabase mode, the initialTransactions are read on the server fresh on revalidation!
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
    <main className="min-h-screen bg-gradient-to-br from-stone-50 to-amber-50 px-6 py-10 text-stone-950">
      <div className="mx-auto max-w-5xl">
        <Link href="/dashboard" className="text-sm font-bold text-amber-700">← ダッシュボードへ</Link>

        {isSupabaseMode && (
          <div className="mt-4 rounded-full bg-emerald-600/10 px-4 py-2 text-center text-xs font-bold text-emerald-800 border border-emerald-600/20">
            🟢 お父さん銀行クラウドDBと100%接続してリアルタイム稼働しています！
          </div>
        )}

        <section className="mt-6 rounded-[2rem] bg-white p-8 shadow-sm">
          <p className="text-sm font-bold text-amber-700">{account.childName}の通帳</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-6">
            <div>
              <h1 className="text-4xl font-black">{account.accountName}</h1>
              <p className="mt-3 text-stone-600">年利 {formatBpsAsPercent(account.annualInterestRateBps)}・月次複利・1円未満切り捨て</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-stone-500">現在の残高</p>
              <p className="text-5xl font-black">{formatYen(balanceYen)}</p>
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl bg-emerald-50 p-5">
              <p className="text-sm font-bold text-emerald-700">利息でもらったお金</p>
              <p className="mt-2 text-3xl font-black text-emerald-950">+{formatYen(interestYen)}</p>
            </div>
            <div className="rounded-3xl bg-sky-50 p-5">
              <p className="text-sm font-bold text-sky-700">次の利息見込み</p>
              <p className="mt-2 text-3xl font-black text-sky-900">+{formatYen(nextInterestYen)}</p>
            </div>
            <div className="rounded-3xl bg-amber-50 p-5">
              <p className="text-sm font-bold text-amber-700">1年後の見込み</p>
              <p className="mt-2 text-3xl font-black text-amber-900">{formatYen(oneYearProjectionYen)}</p>
            </div>
          </div>
        </section>

        <div className="mt-6">
          <TransactionForm
            account={account}
            transactions={transactions}
            onTransactionsChange={handleTransactionsChange}
            isSupabaseMode={isSupabaseMode}
          />
        </div>

        <section className="mt-6">
          <h2 className="mb-4 text-2xl font-black">取引履歴</h2>
          <TransactionList rows={rows} />
        </section>
      </div>
    </main>
  );
}
