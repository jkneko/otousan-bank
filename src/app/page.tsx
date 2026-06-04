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
    <main className="min-h-screen bg-[#faf8f5] text-stone-900 font-sans">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 py-12 lg:py-20">
        
        {/* Navigation */}
        <nav className="flex items-center justify-between border-b border-stone-200 pb-6">
          <Link href="/" className="text-lg font-black tracking-tight text-stone-950">
            お父さん銀行
          </Link>
          <div className="flex items-center gap-4">
            {isSupabaseConfigured && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 border border-emerald-100">
                🟢 クラウド接続済
              </span>
            )}
            <Link
              href="/dashboard"
              className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-stone-850"
            >
              ダッシュボード
            </Link>
          </div>
        </nav>

        {/* Hero Section */}
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start">
          <div className="flex flex-col justify-center">
            <span className="self-start rounded border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
              家庭内ファイナンシャル・ローンチ
            </span>
            <h1 className="mt-6 text-4xl font-black leading-tight tracking-tight text-stone-950 md:text-5xl">
              おうちの預かり金を、<br />通帳体験でかしこく管理。
            </h1>
            <p className="mt-6 text-base text-stone-600 leading-relaxed max-w-lg font-medium">
              年利10%の月次複利シミュレーションに対応した、こどものお金管理システムです。
              アクセス時に、経過した月数ぶんの「ごほうび利息」が、銀行の利子計算と全く同じ数式で自動記帳されます。
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/dashboard"
                className="rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-white shadow hover:bg-amber-600"
              >
                お父さん銀行をはじめる
              </Link>
              <a
                href="#spec"
                className="rounded-lg border border-stone-200 bg-white px-5 py-3 text-sm font-bold text-stone-850 hover:bg-stone-50"
              >
                設計仕様
              </a>
            </div>
          </div>

          {/* Combined Projection Box (Flat Flat) */}
          <div className="border border-stone-200 bg-white p-8 rounded-xl">
            <p className="text-xs font-bold text-stone-400 uppercase tracking-wider">金子家全体の総預かり高</p>
            <p className="mt-2 text-4xl font-black tracking-tight text-stone-950 tabular-nums">{formatYen(totalBalanceYen)}</p>
            
            <div className="mt-6 border-t border-stone-100 pt-6">
              <p className="text-xs font-bold text-stone-400">1年間、このままお父さん銀行に預けると：</p>
              <p className="mt-2 text-2xl font-black text-emerald-800 tabular-nums">{formatYen(oneYearProjectionYen)}</p>
              <p className="mt-1 text-xs text-stone-500">
                （年利10% / 12ヶ月 複利・1円未満切り捨てでのリアル計算結果です）
              </p>
            </div>
          </div>
        </div>

        {/* Child Accounts (Flat Flat layout) */}
        <div>
          <h2 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-6">稼働中のこども口座</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {activeAccounts.map((account) => (
              <AccountCard key={account.id} account={account} transactions={activeTransactions} />
            ))}
          </div>
        </div>

        {/* Feature Specs */}
        <section id="spec" className="border-t border-stone-200 pt-12">
          <h2 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-8">お父さん銀行・設計仕様</h2>
          <div className="grid gap-6 md:grid-cols-4 text-xs font-medium">
            <div className="border border-stone-200 bg-white p-5 rounded-lg">
              <h3 className="font-extrabold text-stone-950">① 台帳記録（トランザクション）方式</h3>
              <p className="mt-2 text-stone-500 leading-relaxed">
                単に数字を書き換えるのではなく全入出金を履歴として保存。いつでも過去の「おつかい履歴」を監査可能です。
              </p>
            </div>
            <div className="border border-stone-200 bg-white p-5 rounded-lg">
              <h3 className="font-extrabold text-stone-950">② 単位は完全な整数円</h3>
              <p className="mt-2 text-stone-500 leading-relaxed">
                浮動小数の計算誤差を回避するため、DBおよびアプリケーション内ではすべて整数単位の「円」として処理します。
              </p>
            </div>
            <div className="border border-stone-200 bg-white p-5 rounded-lg">
              <h3 className="font-extrabold text-stone-950">③ 年利10%自動複利付与</h3>
              <p className="mt-2 text-stone-500 leading-relaxed">
                毎月、月利（10% ÷ 12 ＝ 0.8333...%）が前月までの「利息込み総額」に掛け合わされ、自動記帳されます。
              </p>
            </div>
            <div className="border border-stone-200 bg-white p-5 rounded-lg">
              <h3 className="font-extrabold text-stone-950">④ 本番クラウドDB暗号保護</h3>
              <p className="mt-2 text-stone-500 leading-relaxed">
                Supabase（PostgreSQL）と Row Level Security による制限で、お父さん家族ごとの大切な情報を堅牢に保護します。
              </p>
            </div>
          </div>
        </section>

      </section>
    </main>
  );
}
