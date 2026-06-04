import type { StatementRow } from "@/lib/domain";
import { formatSignedYen, formatYen } from "@/lib/money";

const typeStyles = {
  deposit: { label: "おあずかり", bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  withdrawal: { label: "おひきだし", bg: "bg-rose-50", text: "text-rose-700", border: "border-rose-200" },
  interest: { label: "ふえたりそく", bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  adjustment: { label: "ちょうせい", bg: "bg-stone-50", text: "text-stone-700", border: "border-stone-200" },
};

export function TransactionList({ rows }: { rows: StatementRow[] }) {
  // We reverse the rows to show the newest at the top, like an open passbook, or keep oldest to newest but stylish.
  // In real bank passbooks, it flows from oldest to newest (index 1, 2, 3...) so they are appended at the bottom.
  // Let's keep chronological order (oldest first) but with a clear number line (No.) like a paper passbook!

  return (
    <div className="overflow-hidden rounded-3xl border-4 border-amber-900/10 bg-[#fdfaf2] p-4 shadow-inner md:p-6">
      {/* 通帳のヘッダー・折り返し線風デザイン */}
      <div className="relative mb-6 rounded-2xl bg-amber-900/5 px-4 py-3 text-center text-xs font-black tracking-widest text-[#8b6f4c] uppercase">
        <span>📖 お父さん銀行 通帳台帳 (PASSBOOK STATEMENT)</span>
        <div className="absolute inset-x-0 bottom-0 h-0.5 border-b border-dashed border-amber-900/20" />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse text-left font-mono text-sm text-stone-800">
          <thead>
            <tr className="border-b-2 border-amber-900/20 text-[#8b6f4c] font-bold">
              <th className="px-3 py-3 w-[60px] text-center">No.</th>
              <th className="px-3 py-3 w-[120px]">日付</th>
              <th className="px-3 py-3 w-[150px]">お取引しゅるい</th>
              <th className="px-3 py-3">めも / おつかい先</th>
              <th className="px-3 py-3 w-[140px] text-right">おあずかり金額 (+)</th>
              <th className="px-3 py-3 w-[140px] text-right">おひきだし金額 (-)</th>
              <th className="px-3 py-3 w-[150px] text-right font-black">さしひき残高</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-amber-900/5">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-3 py-10 text-center font-bold text-stone-400 bg-white/50 rounded-2xl">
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
                    className="hover:bg-amber-900/[0.02] transition-colors"
                  >
                    {/* 行番号 */}
                    <td className="px-3 py-4 text-center font-bold text-amber-900/40">
                      {String(index + 1).padStart(2, "0")}
                    </td>

                    {/* 日付 */}
                    <td className="px-3 py-4 font-bold text-stone-900 tabular-nums">
                      {transaction.occurredOn.replace(/-/g, "/")}
                    </td>

                    {/* 取引種別（可愛いラベル） */}
                    <td className="px-3 py-4">
                      <span
                        className={`inline-block rounded-lg px-2.5 py-1 text-xs font-black border ${style.bg} ${style.text} ${style.border}`}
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

                    {/* 差引残高（通帳で一番大事なところ、太字デジタル風または丸文字） */}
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

      {/* 通帳の底に紙の質感や、ノッチ・磁気ストライプ風のアクセントを追加 */}
      <div className="mt-6 flex items-center justify-between border-t border-dashed border-amber-900/10 pt-4 text-xs font-bold text-amber-900/40 font-sans">
        <span>▲ PAGE 01</span>
        <span>お父さん銀行は子供たちの「貯めるチカラ」を応援します。</span>
        <span>O.B. CARD SYSTEM ▲</span>
      </div>
    </div>
  );
}
