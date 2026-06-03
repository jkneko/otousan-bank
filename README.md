# お父さん銀行

Vercel + Supabaseで作る、家庭内の預かり金・おこづかい管理Webサービスです。

## MVPでできていること

- Next.js App Router + TypeScript + Tailwind CSS
- デモ口座のダッシュボード
- 子供別の通帳画面
- 年利10%、月次複利、1円未満切り捨ての利息計算
- 金額フォーマット・利息計算のVitestテスト
- Supabase用SQLスキーマとRLSポリシー雛形

## 開発

```bash
npm install
npm run dev
```

## 検証

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

## Supabase設定

1. Supabaseプロジェクトを作る
2. `supabase/schema.sql` をSQL Editorで実行する
3. `.env.example` を `.env.local` にコピーして値を入れる

```bash
cp .env.example .env.local
```

## 設計メモ

- 正式残高は `transactions` 台帳の合計から計算する
- 利息は `interest` transactionとして記録する
- `interest_runs` の `(account_id, target_month)` unique制約で二重付与を防ぐ
- 金額はDBでは `bigint`、アプリでは円整数として扱う
- 子供ログインは後回し。MVPは親ログインのみを想定

> これは家庭内の記録サービスであり、金融機関・資金移動業ではありません。
