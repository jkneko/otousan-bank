"use client";

import { FormEvent, useMemo, useState } from "react";

import { addTransactionAction } from "@/lib/supabase/actions";
import { createTransaction, TransactionValidationError } from "@/lib/bank-actions";
import type { BankTransaction, ChildAccount } from "@/lib/domain";
import { parseYenInput } from "@/lib/money";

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
