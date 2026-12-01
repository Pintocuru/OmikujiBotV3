# Plugin

## 役割

わんコメに読み込ませる OmikujiBot 専用 Plugin です。OneSDK の Plugin インターフェースを実装し、コメント処理と本番 API の受付を担当します。

おみくじのトリガー判定や実行は Generator 側の責務です。

## エントリーポイント

- 実装: `src/plugin/plugin.ts`
- コメント変換: `src/sdk/subscribe/OmikenComment/OmikenCommentProcessor.ts`
- API アダプター: `server/adapters/pluginAdapter.ts`
- ビルド設定: `tools/viteConfig/vite.botPlugin.config.ts`

Plugin は OneSDK の初期化、コメントフィルター、購読イベント、リクエスト、終了処理を提供します。

## コメント処理とユーザーリスト

- コメントを `processOmikenComment` で OmikujiBot 用の型に変換します。
- 変換できたコメントの投稿者を Server の `userListService` に記録します。
- コメント本文自体は加工せず、そのまま OneComme に返します。
- わんコメの `clear` 購読では、コメント由来のユーザー一覧をリセットします。

## API 連携

Plugin の `request` は `pluginRequest` に処理を委譲します。Plugin Adapter が OneSDK のリクエストを共通形式へ変換し、Server の共通 Router に渡します。

本家は標準 API を提供し、Product は拡張ルートを追加できます。`plugin.ts` は `products/server/registerPrivateRoutes.ts` が存在する場合に登録関数を読み込み、`registerProductRoutesOnce` を通じて Product のルートを一度だけ登録します。

Product 固有 API の実装は Product リポジトリで管理します。本家の Plugin に商品固有のハンドラーを追加しないでください。

関連: [Server](./Server.md)、[Manager](./Manager.md)
