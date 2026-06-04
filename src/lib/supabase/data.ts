import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import type { BankTransaction, ChildAccount } from "../domain";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Unhandled server component cookie writing is expected.
          }
        },
      },
    },
  );
}

// Data access operations for children & families
export async function getChildAccounts(): Promise<ChildAccount[]> {
  const supabase = await createClient();

  // For MVP, we will fetch accounts. If none exist in the DB, we can return empty or seed them.
  // Since we also support loading from DB, let's select.
  const { data, error } = await supabase
    .from("accounts")
    .select(`
      id,
      name,
      annual_interest_rate_bps,
      interest_method,
      family_members!child_member_id (
        display_name
      )
    `);

  if (error || !data) {
    console.error("Error fetching accounts:", error);
    return [];
  }

  return data.map((row) => {
    const members = row.family_members as unknown as { display_name: string } | null;
    return {
      id: row.id,
      childName: members?.display_name || "こども",
      accountName: row.name,
      annualInterestRateBps: row.annual_interest_rate_bps,
      interestMethod: row.interest_method as ChildAccount["interestMethod"],
    };
  });
}

export async function getTransactions(accountId?: string): Promise<BankTransaction[]> {
  const supabase = await createClient();
  let query = supabase
    .from("transactions")
    .select("id, account_id, type, amount_yen, occurred_on, memo")
    .order("occurred_on", { ascending: true });

  if (accountId) {
    query = query.eq("account_id", accountId);
  }

  const { data, error } = await query;
  if (error || !data) {
    console.error("Error fetching transactions:", error);
    return [];
  }

  return data.map((row) => ({
    id: row.id,
    accountId: row.account_id,
    type: row.type as BankTransaction["type"],
    amountYen: Number(row.amount_yen),
    occurredOn: row.occurred_on,
    memo: row.memo || undefined,
  }));
}
