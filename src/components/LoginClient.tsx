"use client";

import { loginAction, signupAction } from "@/lib/supabase/auth-actions";
import { useState } from "react";

export function LoginClient() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsPending(true);

    const formData = new FormData(event.currentTarget);
    const action = isSignUp ? signupAction : loginAction;

    const result = await action(formData);

    if (result && result.error) {
      setError(result.error);
      setIsPending(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#faf8f5] px-6 text-stone-900 font-sans">
      <div className="w-full max-w-sm border border-stone-200 bg-white p-8 shadow-sm rounded-2xl">
        <h1 className="text-2xl font-black tracking-tight text-center">お父さん銀行</h1>
        <p className="mt-2 text-center text-sm text-stone-500">
          {isSignUp ? "新しく親アカウントを作成します" : "親アカウントでログイン"}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-bold text-stone-600 uppercase" htmlFor="displayName">
                お名前
              </label>
              <input
                id="displayName"
                name="displayName"
                type="text"
                required
                placeholder="例: たろうパパ"
                className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-amber-500"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-600 uppercase" htmlFor="email">
              メールアドレス
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-600 uppercase" htmlFor="password">
              パスワード
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm outline-none focus:border-amber-500"
            />
          </div>

          {error && <p className="text-xs font-semibold text-rose-600 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 w-full rounded-lg bg-stone-950 px-4 py-2.5 text-sm font-bold text-white shadow hover:bg-stone-850 disabled:opacity-50"
          >
            {isPending ? "読み込み中..." : isSignUp ? "登録して始める" : "ログイン"}
          </button>
        </form>

        <div className="mt-6 text-center text-xs">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="font-semibold text-amber-800 hover:underline"
          >
            {isSignUp ? "すでにアカウントをお持ちですか？ ログイン" : "新しくアカウントを作りますか？ 会員登録"}
          </button>
        </div>
      </div>
    </div>
  );
}
