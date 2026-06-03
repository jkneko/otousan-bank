import Link from "next/link";

import type { BankTransaction, ChildAccount } from "@/lib/domain";
import { calculateMonthlyInterestYen, sumBalanceYen, sumInterestYen } from "@/lib/interest";
import { formatBpsAsPercent, formatYen } from "@/lib/money";

export function AccountCard({
  account,
  transactions,
}: {
  account: ChildAccount;
  transactions: BankTransaction[];
}) {
  const balanceYen = sumBalanceYen(transactions, account.id);
  const interestYen = sumInterestYen(transactions, account.id);
  const nextInterestYen = calculateMonthlyInterestYen({
    balanceYen,
    annualInterestRateBps: account.annualInterestRateBps,
  });

  return (
    <Link
      href={`/children/${account.id}`}
      className="group rounded-3xl border border-amber-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-amber-700">{account.childName}の口座</p>
          <h2 className="mt-1 text-2xl font-bold text-stone-950">{account.accountName}</h2>
        </div>
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
          年利 {formatBpsAsPercent(account.annualInterestRateBps)}
        </span>
      </div>

      <div className="mt-8">
        <p className="text-sm text-stone-500">現在の残高</p>
        <p className="mt-2 text-4xl font-black tracking-tight text-stone-950">{formatYen(balanceYen)}</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-2xl bg-amber-50 p-4">
          <p className="text-stone-500">これまでの利息</p>
          <p className="mt-1 font-bold text-emerald-700">+{formatYen(interestYen)}</p>
        </div>
        <div className="rounded-2xl bg-sky-50 p-4">
          <p className="text-stone-500">次の月利見込み</p>
          <p className="mt-1 font-bold text-sky-700">+{formatYen(nextInterestYen)}</p>
        </div>
      </div>

      <p className="mt-6 text-sm font-semibold text-amber-700 group-hover:text-amber-900">通帳を見る →</p>
    </Link>
  );
}
