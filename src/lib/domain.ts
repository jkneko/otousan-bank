export type InterestMethod = "monthly_compound" | "yearly_compound" | "daily_compound";

export type TransactionType = "deposit" | "withdrawal" | "interest" | "adjustment";

export type ChildAccount = {
  id: string;
  childName: string;
  accountName: string;
  annualInterestRateBps: number;
  interestMethod: InterestMethod;
};

export type BankTransaction = {
  id: string;
  accountId: string;
  type: TransactionType;
  amountYen: number;
  occurredOn: string;
  memo?: string;
};

export type StatementRow = {
  transaction: BankTransaction;
  balanceYen: number;
};
