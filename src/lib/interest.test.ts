import { describe, expect, it } from "vitest";

import {
  calculateMonthlyInterestYen,
  calculateProjectedBalanceYen,
  calculateStatementRows,
} from "./interest";

const baseAccount = {
  id: "account-1",
  childName: "たろう",
  accountName: "たろう口座",
  annualInterestRateBps: 1000,
  interestMethod: "monthly_compound" as const,
};

describe("calculateMonthlyInterestYen", () => {
  it("calculates 10% annual interest as monthly compound interest rounded down to yen", () => {
    expect(
      calculateMonthlyInterestYen({ balanceYen: 10_000, annualInterestRateBps: 1000 }),
    ).toBe(83);
  });

  it("returns zero for zero or negative balances", () => {
    expect(calculateMonthlyInterestYen({ balanceYen: 0, annualInterestRateBps: 1000 })).toBe(0);
    expect(calculateMonthlyInterestYen({ balanceYen: -500, annualInterestRateBps: 1000 })).toBe(0);
  });
});

describe("calculateProjectedBalanceYen", () => {
  it("compounds monthly interest over the requested month count", () => {
    expect(
      calculateProjectedBalanceYen({
        balanceYen: 10_000,
        annualInterestRateBps: 1000,
        months: 12,
      }),
    ).toBe(11_042);
  });
});

describe("calculateStatementRows", () => {
  it("sorts transactions by date and returns running balances", () => {
    const rows = calculateStatementRows({
      account: baseAccount,
      transactions: [
        {
          id: "t2",
          accountId: "account-1",
          type: "withdrawal",
          amountYen: -800,
          occurredOn: "2026-06-10",
          memo: "おもちゃ",
        },
        {
          id: "t1",
          accountId: "account-1",
          type: "deposit",
          amountYen: 10_000,
          occurredOn: "2026-06-01",
          memo: "お年玉",
        },
      ],
    });

    expect(rows.map((row) => row.balanceYen)).toEqual([10_000, 9_200]);
    expect(rows.map((row) => row.transaction.id)).toEqual(["t1", "t2"]);
  });
});
