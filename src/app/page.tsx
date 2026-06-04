import Link from "next/link";

import { AccountCard } from "@/components/AccountCard";
import { demoAccounts, demoTransactions } from "@/lib/demo-data";
import { calculateProjectedBalanceYen, sumBalanceYen } from "@/lib/interest";
import { formatYen } from "@/lib/money";
import { getChildAccounts, getTransactions } from "@/lib/supabase/data";

export default async function Home() {
  const isSupabaseConfigured = !!process.env.NEXT_PUBLIC_SUPABASE_URL;

  let activeAccounts = demoAccounts;
  let activeTransactions = demoTransactions;

  if (isSupabaseConfigured) {
    const dbAccounts = await getChildAccounts();
    const dbTransactions = await getTransactions();
    if (dbAccounts.length > 0) activeAccounts = dbAccounts;
    if (dbTransactions.length > 0) activeTransactions = dbTransactions;
  }

  const totalBalanceYen = activeAccounts.reduce(
    (sum, account) => sum + sumBalanceYen(activeTransactions, account.id),
    0,
  );
  const oneYearProjectionYen = calculateProjectedBalanceYen({
    balanceYen: totalBalanceYen,
    annualInterestRateBps: 1000,
    months: 12,
  });

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-sky-50 text-stone-950">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10 lg:py-16">
        <nav className="flex items-center justify-between">
          <Link href="/" className="text-xl font-black tracking-tight">お父さん銀行</Link>
          <div className="flex items-center gap-3">
            {isSupabaseConfigured && (
              <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">
                🟢 DB ONLINE
              </span>
            )}
            <Link href="/dashboard" className="rounded-full bg-stone-950 px-5 py-2 text-sm font-bold text-white shadow-sm">
              ダッシュボード
            </Link>
          </div>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="inline-flex rounded-full bg-white px-4 py-2 text-sm font-bold text-amber-700 shadow-sm">
              家庭内のおこづかい・預かり金管理
            </p>
            <h1 className="mt-6 text-5xl font-black leading-tight tracking-tight md:text-7xl">
              子供のお金を、<br />通帳みたいに楽しく管理。
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-stone-700">
              年利10%の月次複利で「貯めると増える」を体験できる家庭内バンクです。
              正式残高は取引台帳から計算し、利息は月1回まとめて付与します。
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/dashboard" className="rounded-full bg-amber-500 px-6 py-3 font-bold text-white shadow-lg shadow-amber-200">
                お父さん銀行を開く
              </Link>
              <a href="#schema" className="rounded-full bg-white px-6 py-3 font-bold text-stone-900 shadow-sm">
                設計を見る
              </a>
            </div>
          </div>

          <div className="rounded-[2rem] bg-white/80 p-6 shadow-2xl shadow-amber-100 backdrop-blur">
            <p className="text-sm font-bold text-stone-500">家族全体の残高</p>
            <p className="mt-2 text-5xl font-black">{formatYen(totalBalanceYen)}</p>
            <div className="mt-6 rounded-3xl bg-emerald-50 p-5">
              <p className="text-sm font-bold text-emerald-700">このまま1年預けると</p>
              <p className="mt-2 text-3xl font-black text-emerald-900">{formatYen(oneYearProjectionYen)}</p>
              <p className="mt-2 text-sm text-emerald-700">月次複利・1円未満切り捨ての見込み</p>
            </div>
          </div>
        </div>

        <section className="grid gap-5 md:grid-cols-2">
          {activeAccounts.map((account) => (
            <AccountCard key={account.id} account={account} transactions={activeTransactions} />
          ))}
        </section>

        <section id="schema" className="grid gap-4 rounded-3xl bg-white p-6 shadow-sm md:grid-cols-4">
          {[
            ["台帳方式", "残高はtransactions合計から算出"],
            ["金額は整数円", "DBではbigint、UIではformatYen"],
            ["利息は月次", "年利10% / 12、1円未満切り捨て"],
            ["RLS連携", "親のみ書き込み設定。安全なDB接続。"],
          ].map(([title, body]) => (
            <div key={title} className="rounded-2xl bg-stone-50 p-4">
              <h3 className="font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{body}</p>
            </div>
          ))}
        </section>
      </section>
    </main>
  );
}
