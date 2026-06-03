import type { BankTransaction, TransactionType } from "./domain";
import { sumBalanceYen } from "./interest";

export class TransactionValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TransactionValidationError";
  }
}

export function createTransaction({
  accountId,
  type,
  amountYen,
  occurredOn,
  memo,
  existingTransactions,
  id,
}: {
  accountId: string;
  type: Exclude<TransactionType, "interest" | "adjustment">;
  amountYen: number;
  occurredOn: string;
  memo?: string;
  existingTransactions: BankTransaction[];
  id?: string;
}): BankTransaction {
  if (!Number.isInteger(amountYen) || amountYen <= 0) {
    throw new TransactionValidationError("金額は1円以上の整数で入力してください");
  }

  const signedAmountYen = type === "withdrawal" ? -amountYen : amountYen;

  if (type === "withdrawal") {
    const currentBalanceYen = sumBalanceYen(existingTransactions, accountId);
    if (amountYen > currentBalanceYen) {
      throw new TransactionValidationError("残高を超える出金はできません");
    }
  }

  return {
    id: id ?? crypto.randomUUID(),
    accountId,
    type,
    amountYen: signedAmountYen,
    occurredOn,
    memo: memo?.trim() || undefined,
  };
}
