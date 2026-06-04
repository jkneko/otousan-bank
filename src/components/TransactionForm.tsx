"use client";

import { FormEvent, useMemo, useState } from "react";

import { addInterestAction, addTransactionAction } from "@/lib/supabase/actions";
import { createTransaction, TransactionValidationError } from "@/lib/bank-actions";
import type { BankTransaction, ChildAccount } from "@/lib/domain";
import { calculateMonthlyInterestYen } from "@/lib/interest";
import { formatYen, parseYenInput } from "@/lib/money";

type TransactionFormProps = {
  account: ChildAccount;
  transactions: BankTransaction[];
  onTransactionsChange: (transactions: BankTransaction[]) => void;
  isSupabaseMode?: boolean;
};

export function TransactionForm({ account, transactions, onTransactionsChange, isSupabaseMode = false }: TransactionFormProps) {
  const [type, setType] = useState<"deposit" | "withdrawal">("deposit");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ kind: "success" | "error"; text: string } | null>(null);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const targetMonth = useMemo(() => today.slice(0, 7), [today]);

  const currentBalanceYen = useMemo(() => {
    return transactions
      .filter((transaction) => transaction.accountId === account.id)
      .reduce((sum, transaction) => sum + transaction.amountYen, 0);
  }, [transactions, account.id]);

  const nextInterestYen = calculateMonthlyInterestYen({
    balanceYen: currentBalanceYen,
    annualInterestRateBps: account.annualInterestRateBps,
  });

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setMessage(null);

    // Validate client-side first
    try {
      parseYenInput(amount);
    } catch (err) {
      const errorText = err instanceof Error ? err.message : "入力エラー";
      setMessage({ kind: "error", text: errorText });
      return;
    }

    setIsSubmitting(true);

    if (isSupabaseMode) {
      const res = await addTransactionAction({
        accountId: account.id,
        type,
        amountYenStr: amount,
        memo: memo.trim() || undefined,
        occurredOn: today,
      });

      setIsSubmitting(false);

      if (res.success) {
        setAmount("");
        setMemo("");
        setMessage({
          kind: "success",
          text: `お取り引き（${type === "deposit" ? "入金" : "出金"}）を安全にDBに記帳しました。`,
        });
      } else {
        setMessage({
          kind: "error",
          text: res.error || "取引の保存に失敗しました",
        });
      }
    } else {
      // Local storage fallback
      try {
        const transaction = createTransaction({
          accountId: account.id,
          type,
          amountYen: parseYenInput(amount),
          occurredOn: today,
          memo,
          existingTransactions: transactions,
        });

        onTransactionsChange([...transactions, transaction]);
        setAmount("");
        setMemo("");
        setMessage({
          kind: "success",
          text: `${type === "deposit" ? "入金" : "出金"}を記録しました（デモ用ブラウザ保存）`,
        });
      } catch (error) {
        setMessage({
          kind: "error",
          text: error instanceof TransactionValidationError ? error.message : "エラーが発生しました",
        });
      } finally {
        setIsSubmitting(false);
      }
    }
  }

  async function handleAddInterest() {
    if (nextInterestYen <= 0) {
      setMessage({ kind: "error", text: "付与できる利息がありません" });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    if (isSupabaseMode) {
      const res = await addInterestAction({
        accountId: account.id,
        amountYen: nextInterestYen,
        occurredOn: today,
        targetMonth,
      });

      setIsSubmitting(false);

      if (res.success) {
        setMessage({
          kind: "success",
          text: `${targetMonth.slice(5)}月分のごほうび利息 ${formatYen(nextInterestYen)} を付与しました。`,
        });
      } else {
        setMessage({
          kind: "error",
          text: res.error || "利息の保存に失敗しました",
        });
      }
    } else {
      // Local storage fallback
      const transaction: BankTransaction = {
        id: crypto.randomUUID(),
        accountId: account.id,
        type: "interest",
        amountYen: nextInterestYen,
        occurredOn: today,
        memo: `${targetMonth.slice(5)}月分の利息（デモ用ブラウザ保存）`,
      };

      onTransactionsChange([...transactions, transaction]);
      setMessage({ kind: "success", text: `利息 ${formatYen(nextInterestYen)} を付与しました` });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="border border-stone-200 bg-white p-6 rounded-xl">
      <h3 className="text-base font-black text-stone-900 flex items-center gap-2">
        <span>⚙️</span>
        お取り引きの追加・ごほうび記帳
      </h3>
      <p className="mt-1 text-xs text-stone-500 font-medium">
        {isSupabaseMode
          ? "ここに記録した内容は、リアルタイムにお手元のクラウドデータベース（PostgreSQL）に安全に反映されます。"
          : "デモ動作中。データはブラウザのlocalStorageに一時的に保存されます。"}
      </p>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-3 grid-cols-1 sm:grid-cols-4">
        <select
          value={type}
          disabled={isSubmitting}
          onChange={(event) => setType(event.target.value as "deposit" | "withdrawal")}
          className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm font-semibold outline-none focus:border-stone-400 disabled:opacity-50"
        >
          <option value="deposit">おあずかり（入金）</option>
          <option value="withdrawal">おひきだし（出金）</option>
        </select>
        <input
          inputMode="numeric"
          disabled={isSubmitting}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="金額 (円) 例: 1000"
          className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-stone-400 disabled:opacity-50 font-mono"
        />
        <input
          disabled={isSubmitting}
          value={memo}
          onChange={(event) => setMemo(event.target.value)}
          placeholder="おつかい理由・めも 例: おこづかい"
          className="rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-stone-400 disabled:opacity-50"
        />
        <button
          disabled={isSubmitting}
          className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-bold text-white hover:bg-stone-800 disabled:opacity-50"
        >
          {isSubmitting ? "記帳中..." : "お取引を記帳する"}
        </button>
      </form>

      {/* Manual Interest override helper box */}
      <div className="mt-5 flex flex-col gap-4 border-t border-stone-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-stone-500 font-medium">
          ※ 次回予定日を待たずに今すぐごほうび利息を付与する場合は、右のボタンから即座に「手動前倒し付与」することも可能です。
        </div>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleAddInterest}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50 disabled:opacity-50 whitespace-nowrap self-start"
        >
          <span>🎁</span>
          <span>利息 {formatYen(nextInterestYen)} を手動付与する</span>
        </button>
      </div>

      {message ? (
        <p
          className={`mt-4 rounded-lg px-4 py-2.5 text-xs font-semibold ${
            message.kind === "success"
              ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
              : "bg-rose-50 text-rose-800 border border-rose-100"
          }`}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
