"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "./server";
import { getChildAccounts } from "./data";
import { processAutomaticInterest } from "./interest-scheduler";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: `ログインに失敗しました: ${error.message}` };
  }

  // ----- Automatic interest accrual on login -----
  try {
    // Fetch all child accounts for the logged‑in parent user
    const accounts = await getChildAccounts();
    for (const acc of accounts) {
      // Run accrual for each account; ignore errors so login still proceeds
      await processAutomaticInterest(acc.id).catch((e) => {
        console.error(`自動利息付与失敗 (account ${acc.id}):`, e);
      });
    }
  } catch (e) {
    console.error("自動利息付与全体エラー:", e);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function signupAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const displayName = formData.get("displayName") as string;

  const supabase = await createClient();

  const { data: authData, error: authErr } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authErr || !authData.user) {
    return { error: `会員登録に失敗しました: ${authErr?.message || "不明なエラー"}` };
  }

  // Insert profile row
  const { error: profileErr } = await supabase.from("profiles").insert({
    id: authData.user.id,
    display_name: displayName || "お父さん",
  });

  if (profileErr) {
    console.error("Profile insertion failed:", profileErr.message);
  }

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function logoutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/");
  redirect("/");
}
