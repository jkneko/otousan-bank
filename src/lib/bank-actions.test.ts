import { describe, expect, it } from "vitest";

import { createTransaction, TransactionValidationError } from "./bank-actions";
import type { BankTransaction } from "./domain";

const transactions: BankTransaction[] = [
  {
    id: "initial-deposit",
    accountId: "taro",
    type: "deposit",
    amountYen: 1_000,
    occurredOn: "2026-06-01",
    memo: "初回入金",
  },
];

describe("createTransaction", () => {
  it("creates a positive deposit transaction", () => {
    const transaction = createTransaction({
      accountId: "taro",
      type: "deposit",
      amountYen: 500,
      occurredOn: "2026-06-03",
      memo: "おこづかい",
      existingTransactions: transactions,
      id: "deposit-1",
    });

    expect(transaction).toEqual({
      id: "deposit-1",
      accountId: "taro",
      type: "deposit",
      amountYen: 500,
      occurredOn: "2026-06-03",
      memo: "おこづかい",
    });
  });

  it("creates a negative withdrawal transaction", () => {
    const transaction = createTransaction({
      accountId: "taro",
      type: "withdrawal",
      amountYen: 300,
      occurredOn: "2026-06-03",
      memo: "本を買う",
      existingTransactions: transactions,
      id: "withdrawal-1",
    });

    expect(transaction.amountYen).toBe(-300);
    expect(transaction.type).toBe("withdrawal");
  });

  it("rejects withdrawals that exceed current balance", () => {
    expect(() =>
      createTransaction({
        accountId: "taro",
        type: "withdrawal",
        amountYen: 1_001,
        occurredOn: "2026-06-03",
        memo: "高すぎる買い物",
        existingTransactions: transactions,
        id: "withdrawal-2",
      }),
    ).toThrow(TransactionValidationError);
  });
});
