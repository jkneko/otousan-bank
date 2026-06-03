import type { BankTransaction, ChildAccount, StatementRow } from "./domain";

export function calculateMonthlyInterestYen({
  balanceYen,
  annualInterestRateBps,
}: {
  balanceYen: number;
  annualInterestRateBps: number;
}): number {
  if (balanceYen <= 0 || annualInterestRateBps <= 0) {
    return 0;
  }

  return Math.floor((balanceYen * annualInterestRateBps) / 10_000 / 12);
}

export function calculateProjectedBalanceYen({
  balanceYen,
  annualInterestRateBps,
  months,
}: {
  balanceYen: number;
  annualInterestRateBps: number;
  months: number;
}): number {
  let projectedBalance = balanceYen;

  for (let month = 0; month < months; month += 1) {
    projectedBalance += calculateMonthlyInterestYen({
      balanceYen: projectedBalance,
      annualInterestRateBps,
    });
  }

  return projectedBalance;
}

export function calculateStatementRows({
  account,
  transactions,
}: {
  account: ChildAccount;
  transactions: BankTransaction[];
}): StatementRow[] {
  const sortedTransactions = transactions
    .filter((transaction) => transaction.accountId === account.id)
    .sort((a, b) => {
      const dateOrder = a.occurredOn.localeCompare(b.occurredOn);
      if (dateOrder !== 0) return dateOrder;
      return a.id.localeCompare(b.id);
    });

  let balanceYen = 0;

  return sortedTransactions.map((transaction) => {
    balanceYen += transaction.amountYen;

    return {
      transaction,
      balanceYen,
    };
  });
}

export function sumBalanceYen(transactions: BankTransaction[], accountId: string): number {
  return transactions
    .filter((transaction) => transaction.accountId === accountId)
    .reduce((sum, transaction) => sum + transaction.amountYen, 0);
}

export function sumInterestYen(transactions: BankTransaction[], accountId: string): number {
  return transactions
    .filter((transaction) => transaction.accountId === accountId && transaction.type === "interest")
    .reduce((sum, transaction) => sum + transaction.amountYen, 0);
}
