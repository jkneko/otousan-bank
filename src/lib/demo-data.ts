import type { BankTransaction, ChildAccount } from "./domain";

export const demoAccounts: ChildAccount[] = [
  {
    id: "taro",
    childName: "たろう",
    accountName: "たろう口座",
    annualInterestRateBps: 1000,
    interestMethod: "monthly_compound",
  },
  {
    id: "hanako",
    childName: "はなこ",
    accountName: "はなこ口座",
    annualInterestRateBps: 1000,
    interestMethod: "monthly_compound",
  },
];

export const demoTransactions: BankTransaction[] = [
  {
    id: "taro-2026-01-01",
    accountId: "taro",
    type: "deposit",
    amountYen: 10_000,
    occurredOn: "2026-01-01",
    memo: "お年玉を預け入れ",
  },
  {
    id: "taro-2026-02-01",
    accountId: "taro",
    type: "interest",
    amountYen: 83,
    occurredOn: "2026-02-01",
    memo: "1月分の利息",
  },
  {
    id: "taro-2026-03-03",
    accountId: "taro",
    type: "deposit",
    amountYen: 500,
    occurredOn: "2026-03-03",
    memo: "おこづかい",
  },
  {
    id: "taro-2026-04-10",
    accountId: "taro",
    type: "withdrawal",
    amountYen: -800,
    occurredOn: "2026-04-10",
    memo: "本を買った",
  },
  {
    id: "hanako-2026-01-01",
    accountId: "hanako",
    type: "deposit",
    amountYen: 5_000,
    occurredOn: "2026-01-01",
    memo: "お年玉を預け入れ",
  },
  {
    id: "hanako-2026-02-01",
    accountId: "hanako",
    type: "interest",
    amountYen: 41,
    occurredOn: "2026-02-01",
    memo: "1月分の利息",
  },
];
