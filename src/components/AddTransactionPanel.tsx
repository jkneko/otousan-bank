export function AddTransactionPanel() {
  return (
    <div className="rounded-3xl border border-dashed border-amber-300 bg-amber-50/70 p-6">
      <div className="flex items-start gap-3">
        <span className="text-2xl">🧾</span>
        <div>
          <h3 className="text-lg font-bold text-stone-950">次に実装する操作</h3>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            Supabase接続後、ここはServer Actionの入金・出金フォームになります。MVPでは
            <strong> 親だけが書き込み可能 </strong>にし、子供画面は閲覧専用にします。
          </p>
        </div>
      </div>
    </div>
  );
}
