import type { StatementRow } from "@/lib/domain";
import { formatSignedYen, formatYen } from "@/lib/money";

const typeLabel = {
  deposit: "入金",
  withdrawal: "出金",
  interest: "利息",
  adjustment: "調整",
};

export function TransactionList({ rows }: { rows: StatementRow[] }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">
      <div className="grid grid-cols-[1fr_88px_120px_120px] gap-4 bg-stone-100 px-5 py-3 text-sm font-bold text-stone-600 max-md:hidden">
        <span>日付・メモ</span>
        <span>種別</span>
        <span className="text-right">金額</span>
        <span className="text-right">残高</span>
      </div>
      <div className="divide-y divide-stone-100">
        {rows.map(({ transaction, balanceYen }) => (
          <div
            key={transaction.id}
            className="grid grid-cols-[1fr_88px_120px_120px] gap-4 px-5 py-4 text-sm max-md:grid-cols-2"
          >
            <div>
              <p className="font-semibold text-stone-950">{transaction.occurredOn}</p>
              <p className="mt-1 text-stone-500">{transaction.memo}</p>
            </div>
            <div className="max-md:text-right">
              <span className="rounded-full bg-stone-100 px-3 py-1 font-semibold text-stone-700">
                {typeLabel[transaction.type]}
              </span>
            </div>
            <p className={`text-right font-bold ${transaction.amountYen >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
              {formatSignedYen(transaction.amountYen)}
            </p>
            <p className="text-right font-bold text-stone-950">{formatYen(balanceYen)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
