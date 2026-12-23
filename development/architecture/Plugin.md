# Plugin

## 役割

わんコメに読み込ませる OmikujiBot 専用 Plugin です。わんコメのプラグイン仕様を実装し、コメントの記録と本番 API の受付を担当します。

おみくじのトリガー判定や実行は Generator 側の責務です。

## エントリーポイントとビルド

- 実装: `src/plugin/plugin.ts`
- コメント変換: `src/sdk/subscribe/OmikenComment/OmikenCommentProcessor.ts`
- API アダプター: `server/adapters/pluginAdapter.ts`
- ビルド設定: `tools/viteConfig/vite.botPlugin.build.ts`

`npm run build:plugin` で、CommonJS の `dist/OmikujiBotPlugin-<バージョン>/plugin.js` と ZIP を生成します。OneSDK は成果物に含めません。

## わんコメとの接点

| 定義                   | 用途                                   |
| ---------------------- | -------------------------------------- |
| `init` / `destroy`     | 起動・終了をわんコメに通知             |
| `filterComment`        | コメントしたユーザーを記録             |
| `subscribe` の `clear` | コメント由来のユーザー一覧をリセット   |
| `subscribe` の `meta`  | 配信ごとのコメント数・ギフト金額を集計 |
| `request`              | API リクエストを処理                   |

利用するデータは `permissions` で宣言します。現在の指定は `filter.comment`、`clear`、`meta` です。扱うデータを増やす場合は、指定も追加します。

## コメント処理とユーザーリスト

- コメントを `processOmikenComment` で OmikujiBot 用の型に変換します。
- 変換できたコメントの投稿者を、Server の `userListService` に記録します。
- コメントは加工せず、そのままわんコメに返します。

## API 連携

API の URL は `http://localhost:11180/api/plugins/OmikujiBotPlugin` です。

`request` は `pluginRequest` に処理を委譲します。Plugin Adapter がリクエストを共通形式へ変換して Server の共通 Router に渡し、結果は `code` と JSON 文字列の `response` で返します。

拡張ルートは `registerProductRoutesOnce` で一度だけ登録します。本家の Plugin には、商品固有のハンドラーを追加しません。

関連: [Server](./Server.md)、[Manager](./Manager.md)
