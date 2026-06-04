import { getChildAccounts, getTransactions, createClient } from "./data";
import { findMissingInterestMonths } from "../interest-scheduler";
import { sumBalanceYen, calculateMonthlyInterestYen } from "../interest";

export async function processAutomaticInterest(accountId: string): Promise<number> {
  const supabase = await createClient();

  // 1. Fetch account Opened At and Annual Interest Rate
  const rawAccounts = await getChildAccounts();
  const account = rawAccounts.find((a) => a.id === accountId);
  if (!account) return 0;

  // Let's assume accounts table has an opened_at or fallback to its created_at.
  // We can query custom opened_at date
  const { data: accData, error: accErr } = await supabase
    .from("accounts")
    .select("opened_at")
    .eq("id", accountId)
    .single();

  if (accErr || !accData) return 0;
  const openedAt = accData.opened_at || "2026-06-01";

  // 2. Fetch existing interest runs target_months
  const { data: runs, error: runsErr } = await supabase
    .from("interest_runs")
    .select("target_month")
    .eq("account_id", accountId);

  if (runsErr || !runs) return 0;
  const existingMonths = runs.map((r) => r.target_month);

  // 3. Determine missing months up to the PREVIOUS month.
  // Note: We only accrue automatic interest for COMPLETED months!
  // e.g., if today is June 3, 2026, the last fully-completed month is May 2026 (2026-05).
  // This avoids giving partial interest mid-month or calculation confusion.
  const today = new Date().toISOString().slice(0, 10);
  const currentMonthStr = today.slice(0, 7); // "2026-06"

  // Subtract 1 month to get previous month
  const [yr, mo] = currentMonthStr.split("-").map(Number);
  let prevYear = yr;
  let prevMonth = mo - 1;
  if (prevMonth === 0) {
    prevMonth = 12;
    prevYear -= 1;
  }
  const lastCompletedMonth = `${prevYear}-${String(prevMonth).padStart(2, "0")}`;

  const missingMonths = findMissingInterestMonths(openedAt, existingMonths, lastCompletedMonth);
  if (missingMonths.length === 0) {
    return 0;
  }

  let interestAddedCount = 0;

  // 4. Iterate over each missing month chronologically and compound!
  for (const month of missingMonths) {
    // Determine the balance up to the end of that target month (e.g. for "2026-05", up to 2026-05-31).
    // In simple form, it's transactions that occurred on or before the last day of that month.
    const [y, m] = month.split("-").map(Number);
    const lastDay = new Date(y, m, 0).getDate(); // standard JS trick to get days in month
    const endOfMonthDate = `${y}-${String(m).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;

    // Get transactions historically up to end of that month
    const allTx = await getTransactions(accountId);
    const txBeforeEnd = allTx.filter((t) => t.occurredOn <= endOfMonthDate);
    const balanceAtMonthEnd = sumBalanceYen(txBeforeEnd, accountId);

    if (balanceAtMonthEnd <= 0) {
      continue;
    }

    const calculatedInterest = calculateMonthlyInterestYen({
      balanceYen: balanceAtMonthEnd,
      annualInterestRateBps: account.annualInterestRateBps,
    });

    if (calculatedInterest <= 0) {
      continue;
    }

    // Try starting interest run
    const { error: runError } = await supabase.from("interest_runs").insert({
      account_id: accountId,
      target_month: month,
      from_date: `${month}-01`,
      to_date: endOfMonthDate,
      principal_yen: balanceAtMonthEnd,
      interest_yen: calculatedInterest,
      annual_interest_rate_bps: account.annualInterestRateBps,
      method: "monthly_compound",
    });

    if (runError) {
      // Duplication or race conditions are safely rejected via constraints!
      continue;
    }

    // Insert actual transaction
    const { error: txError } = await supabase.from("transactions").insert({
      account_id: accountId,
      type: "interest",
      amount_yen: calculatedInterest,
      occurred_on: endOfMonthDate, // Backdate to last day of that month!
      memo: `${m}月分のご褒美利息（自動計算）`,
    });

    if (txError) {
      console.error("Failed to insert interest transaction:", txError);
    } else {
      interestAddedCount += 1;
    }
  }

  return interestAddedCount;
}
