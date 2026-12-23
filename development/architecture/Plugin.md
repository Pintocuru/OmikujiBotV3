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

- コメントを `processOmikenComment` で OmikujiBot 用の型に変換します。変換できないコメントはそのまま返します。
- 変換できたコメントの投稿者を Server の `userListService` に記録します。記録はコメントフィルターより前なので、名簿には原文が残ります。
- 本家自身はコメント本文を加工しません。Product が登録したコメントフィルター（`server/core/commentFilters.ts`）が登録順に実行され、`data.comment` の書き換え、`data.speechText` の空文字化（表示は残して読み上げだけ止める）、`false` の返却（コメントを弾く）ができます。フィルター未登録時は従来どおりそのまま返します。
- フィルターが例外を投げた場合は、そのフィルターの加工を取り消して次のフィルターへ進みます。コメント処理自体は止めません。
- フィルターには変換済みコメントと、そのユーザーのタグ値を読む `getTag` が渡されます。タグが無い・空白のときは `undefined` です。
- わんコメの `clear` 購読では、コメント由来のユーザー一覧をリセットします。

## API 連携

Plugin の `request` は `pluginRequest` に処理を委譲します。Plugin Adapter が OneSDK のリクエストを共通形式へ変換し、Server の共通 Router に渡します。

本家は標準 API を提供し、Product は拡張ルートを追加できます。`plugin.ts` は `products/server/registerPrivateRoutes.ts` が存在する場合に登録関数を読み込み、`registerProductRoutesOnce` を通じて Product のルートを一度だけ登録します。同ファイルが任意で export する `registerPrivateCommentFilters` があれば、`registerProductCommentFiltersOnce` を通じて一度だけ呼び、Product のコメントフィルターを登録します。

Product 固有 API とコメントフィルターの実装は Product リポジトリで管理します。本家の Plugin に商品固有のハンドラーや加工ロジックを追加しないでください。

関連: [Server](./Server.md)、[Manager](./Manager.md)
