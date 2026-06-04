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
      className="group block border border-stone-200 bg-white p-6 transition-colors hover:border-stone-400 rounded-xl"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-stone-500">{account.childName} のうちょう</p>
          <h2 className="mt-1 text-xl font-bold text-stone-900">{account.accountName}</h2>
        </div>
        <span className="inline-block border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-semibold text-stone-600 rounded">
          年利 {formatBpsAsPercent(account.annualInterestRateBps)}
        </span>
      </div>

      <div className="mt-6">
        <p className="text-xs text-stone-400 uppercase tracking-wider">げんざいのざんだか</p>
        <p className="mt-1.5 text-3xl font-black text-stone-950 tabular-nums">{formatYen(balanceYen)}</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 border-t border-stone-100 pt-4 text-xs font-medium">
        <div>
          <p className="text-stone-400">これまでのごほうび</p>
          <p className="mt-1 font-bold text-emerald-700">+{formatYen(interestYen)}</p>
        </div>
        <div>
          <p className="text-stone-400">つぎのりそく（見込み）</p>
          <p className="mt-1 font-bold text-stone-600">+{formatYen(nextInterestYen)}</p>
        </div>
      </div>

      <p className="mt-6 text-xs font-semibold text-amber-800 group-hover:text-amber-950">記帳履歴・うちょうを見る →</p>
    </Link>
  );
}
