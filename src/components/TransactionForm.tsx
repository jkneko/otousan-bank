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
      const errorText = err instanceof Error ? err.message : "読み込みエラー";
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
          text: `【お父さん銀行データベース】${type === "deposit" ? "入金" : "出金"}を安全に保存しました！`,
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
          text: `${type === "deposit" ? "入金" : "出金"}を記録しました（ブラウザ内一時保存）`,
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
          text: `【お父さん銀行データベース】${targetMonth.slice(5)}月分のご褒美利息 ${formatYen(nextInterestYen)} を付与し、二重付与ロックを掛けました！`,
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
        memo: `${targetMonth.slice(5)}月分の利息（ブラウザ内一時保存）`,
      };

      onTransactionsChange([...transactions, transaction]);
      setMessage({ kind: "success", text: `利息 ${formatYen(nextInterestYen)} を付与しました` });
      setIsSubmitting(false);
    }
  }

  return (
    <div className="rounded-3xl border border-amber-200 bg-white p-6 shadow-sm">
      <div className="flex items-start gap-3">
        <span className="text-2xl">🧾</span>
        <div>
          <h3 className="text-lg font-bold text-stone-950">
            {isSupabaseMode ? "💰 お父さん銀行クラウドDBへ記録" : "入出金を記録する"}
          </h3>
          <p className="mt-1 text-sm leading-6 text-stone-600">
            {isSupabaseMode
              ? "保護されたお父さん銀行データベースに直接つながっています。セキュリティルール（RLS）で安全に暗号保護されています。"
              : "いまはブラウザ内保存のMVPです。Supabase接続後は同じ操作をDBへ保存します。"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 grid gap-3 md:grid-cols-[150px_1fr_1fr_auto]">
        <select
          value={type}
          disabled={isSubmitting}
          onChange={(event) => setType(event.target.value as "deposit" | "withdrawal")}
          className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 font-semibold outline-none focus:border-amber-400 disabled:opacity-50"
        >
          <option value="deposit">入金</option>
          <option value="withdrawal">出金</option>
        </select>
        <input
          inputMode="numeric"
          disabled={isSubmitting}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          placeholder="金額 例: 500"
          className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 disabled:opacity-50"
        />
        <input
          disabled={isSubmitting}
          value={memo}
          onChange={(event) => setMemo(event.target.value)}
          placeholder="メモ 例: おこづかい"
          className="rounded-2xl border border-stone-200 bg-stone-50 px-4 py-3 outline-none focus:border-amber-400 disabled:opacity-50"
        />
        <button
          disabled={isSubmitting}
          className="rounded-2xl bg-amber-500 px-5 py-3 font-bold text-white shadow-sm hover:bg-amber-600 disabled:opacity-50"
        >
          {isSubmitting ? "送信中..." : "記録"}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-emerald-50 p-4">
        <p className="text-sm font-semibold text-emerald-800">
          次の月次利息見込み: <span className="text-lg font-black">+{formatYen(nextInterestYen)}</span>
        </p>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleAddInterest}
          className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {isSubmitting ? "処理中..." : "利息を付与"}
        </button>
      </div>

      {message ? (
        <p
          className={`mt-4 rounded-2xl px-4 py-3 text-sm font-bold ${
            message.kind === "success" ? "bg-sky-50 text-sky-800" : "bg-rose-50 text-rose-800"
          }`}
        >
          {message.text}
        </p>
      ) : null}
    </div>
  );
}
