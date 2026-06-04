import type { StatementRow } from "@/lib/domain";
import { formatSignedYen, formatYen } from "@/lib/money";

const typeStyles = {
  deposit: { label: "おあずかり", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  withdrawal: { label: "おひきだし", bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" },
  interest: { label: "ふえたりそく", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  adjustment: { label: "ちょうせい", bg: "bg-stone-50", text: "text-stone-700", border: "border-stone-200" },
};

export function TransactionList({ rows }: { rows: StatementRow[] }) {
  return (
    <div className="overflow-hidden border border-stone-200 bg-[#fdfaf2] p-4 shadow-inner rounded-xl md:p-6">
      {/* 折返し線インク調デザイン */}
      <div className="relative mb-6 rounded-lg bg-stone-900/[0.03] px-4 py-3 text-center text-xs font-black tracking-widest text-[#8b6f4c] uppercase">
        <span>📖 お父さん銀行 通帳台帳 (PASSBOOK STATEMENT)</span>
        <div className="absolute inset-x-0 bottom-0 h-0.5 border-b border-dashed border-amber-900/20" />
      </div>

      {/* ■ スマホ表示: モバイル最適化のリストレイアウト (画面幅 md 未満で表示) */}
      <div className="block md:hidden">
        {rows.length === 0 ? (
          <div className="py-10 text-center font-bold text-stone-400 bg-white/50 rounded-lg">
            まだお取引がありません。最初の入金を記録しましょう！
          </div>
        ) : (
          <div className="divide-y divide-stone-200/60">
            {rows.map(({ transaction, balanceYen }, index) => {
              const style = typeStyles[transaction.type];
              const isPositive = transaction.amountYen >= 0;

              return (
                <div
                  key={transaction.id}
                  className="py-4 flex items-start justify-between gap-3 text-stone-800"
                >
                  {/* 左側情報 (インデックス, 日付, タイプタグ, メモ) */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[11px] font-black text-amber-900/40 font-mono">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-xs font-bold text-stone-500 font-mono tracking-tight text-stone-600">
                        {transaction.occurredOn.replace(/-/g, "/")}
                      </span>
                      <span
                        className={`inline-block rounded px-1.5 py-0.5 text-[10px] font-black leading-none border ${style.bg} ${style.text} ${style.border}`}
                      >
                        {style.label}
                      </span>
                    </div>
                    <div className="mt-1.5 text-[14px] font-semibold text-stone-800 break-words font-sans leading-snug">
                      {transaction.memo || <span className="text-stone-300">---</span>}
                    </div>
                  </div>

                  {/* 右側情報 (金額, 取引残高) */}
                  <div className="text-right flex-shrink-0 flex flex-col justify-between items-end min-w-[110px]">
                    <div
                      className={`text-[15px] font-extrabold font-mono tabular-nums ${
                        isPositive ? "text-emerald-700" : "text-rose-700"
                      }`}
                    >
                      {isPositive ? "+" : "-"}
                      {formatYen(Math.abs(transaction.amountYen))}
                    </div>
                    <div className="mt-1 text-xs text-stone-500 font-medium font-mono tabular-nums">
                      <span className="text-[10px] text-stone-400 font-bold mr-1">残高</span>
                      {formatYen(balanceYen)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ■ デスクトップ表示: これまでの精密な通帳表 (画面幅 md 以上で表示) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse text-left font-mono text-sm text-stone-800">
          <thead>
            <tr className="border-b-2 border-stone-200 text-[#8b6f4c] font-bold">
              <th className="px-3 py-3 w-[60px] text-center">No.</th>
              <th className="px-3 py-3 w-[120px]">日付</th>
              <th className="px-3 py-3 w-[150px]">お取引しゅるい</th>
              <th className="px-3 py-3">めも / おつかい先</th>
              <th className="px-3 py-3 w-[140px] text-right">おあずかり金額 (+)</th>
              <th className="px-3 py-3 w-[140px] text-right">おひきだし金額 (-)</th>
              <th className="px-3 py-3 w-[150px] text-right font-black">さしひき残高</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200/50">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center font-bold text-stone-400 bg-white/50 rounded-lg">
                  まだお取引がありません。最初の入金を記録しましょう！
                </td>
              </tr>
            ) : (
              rows.map(({ transaction, balanceYen }, index) => {
                const style = typeStyles[transaction.type];
                const isPositive = transaction.amountYen >= 0;

                return (
                  <tr
                    key={transaction.id}
                    className="hover:bg-amber-900/[0.01] transition-colors"
                  >
                    {/* 行番号 */}
                    <td className="px-3 py-4 text-center font-bold text-amber-900/40">
                      {String(index + 1).padStart(2, "0")}
                    </td>

                    {/* 日付 */}
                    <td className="px-3 py-4 font-bold text-stone-900 tabular-nums">
                      {transaction.occurredOn.replace(/-/g, "/")}
                    </td>

                    {/* 取引種別 */}
                    <td className="px-3 py-4">
                      <span
                        className={`inline-block rounded px-2 py-0.5 text-xs font-black border ${style.bg} ${style.text} ${style.border}`}
                      >
                        {style.label}
                      </span>
                    </td>

                    {/* メモ */}
                    <td className="px-3 py-4 text-stone-600 font-sans font-medium">
                      {transaction.memo || <span className="text-stone-300">---</span>}
                    </td>

                    {/* おあずかり（プラス） */}
                    <td className="px-3 py-4 text-right font-bold text-emerald-700 tabular-nums">
                      {isPositive ? formatSignedYen(transaction.amountYen) : ""}
                    </td>

                    {/* おひきだし（マイナス） */}
                    <td className="px-3 py-4 text-right font-bold text-rose-700 tabular-nums">
                      {!isPositive ? formatYen(Math.abs(transaction.amountYen)) : ""}
                    </td>

                    {/* 差引残高 */}
                    <td className="px-3 py-4 text-right font-black text-amber-950 tabular-nums text-base">
                      {formatYen(balanceYen)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-dashed border-stone-200 pt-4 text-xs font-bold text-stone-400 font-sans">
        <span>▲ PAGE 01</span>
        <span className="hidden sm:inline">お父さん銀行は子供たちの「貯めるチカラ」を応援します。</span>
        <span className="sm:hidden">お父さん銀行おあずかりシステム</span>
        <span>O.B. CARD SYSTEM ▲</span>
      </div>
    </div>
  );
}
