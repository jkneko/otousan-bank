"use server";

import { revalidatePath } from "next/cache";

import { createTransaction } from "../bank-actions";
import { parseYenInput } from "../money";
import { createClient, getTransactions } from "./data";

export async function addTransactionAction({
  accountId,
  type,
  amountYenStr,
  memo,
  occurredOn,
}: {
  accountId: string;
  type: "deposit" | "withdrawal";
  amountYenStr: string;
  memo?: string;
  occurredOn: string;
}) {
  const supabase = await createClient();

  try {
    // 1. Get existing transactions for balance check
    const existing = await getTransactions(accountId);
    const amountYen = parseYenInput(amountYenStr);

    // 2. Validate and build transaction object
    const validated = createTransaction({
      accountId,
      type,
      amountYen,
      occurredOn,
      memo,
      existingTransactions: existing,
    });

    // 3. Save to Supabase
    const { error } = await supabase.from("transactions").insert({
      id: validated.id,
      account_id: validated.accountId,
      type: validated.type,
      amount_yen: validated.amountYen,
      occurred_on: validated.occurredOn,
      memo: validated.memo || null,
    });

    if (error) {
      throw new Error(`DB保存エラー: ${error.message}`);
    }

    revalidatePath(`/children/${accountId}`);
    revalidatePath("/dashboard");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "取引に失敗しました",
    };
  }
}

export async function addInterestAction({
  accountId,
  amountYen,
  occurredOn,
  targetMonth,
}: {
  accountId: string;
  amountYen: number;
  occurredOn: string;
  targetMonth: string;
}) {
  const supabase = await createClient();

  try {
    // 1. Transaction to prevent double interest run
    const { error: runError } = await supabase.from("interest_runs").insert({
      account_id: accountId,
      target_month: targetMonth,
      from_date: `${targetMonth}-01`,
      to_date: occurredOn,
      principal_yen: 0, // Simplified for MVP
      interest_yen: amountYen,
      annual_interest_rate_bps: 1000,
      method: "monthly_compound",
    });

    if (runError) {
      if (runError.code === "23505") {
        throw new Error("この月のご褒美利息はすでに付与されています。");
      }
      throw new Error(`利息履歴登録エラー: ${runError.message}`);
    }

    // 2. Insert transaction
    const { error: txError } = await supabase.from("transactions").insert({
      account_id: accountId,
      type: "interest",
      amount_yen: amountYen,
      occurred_on: occurredOn,
      memo: `${targetMonth.slice(5)}月分のご褒美利息`,
    });

    if (txError) {
      // Rollback interest run manually if possible, but for MVP simpler error
      throw new Error(`利息付与エラー: ${txError.message}`);
    }

    revalidatePath(`/children/${accountId}`);
    revalidatePath("/dashboard");
    revalidatePath("/");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "利息付与に失敗しました",
    };
  }
}
