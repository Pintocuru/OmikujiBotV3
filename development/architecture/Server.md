# Server

## 役割

Manager、Generator、Console などからの API リクエストを処理し、設定ファイル・ゲーム状態・ユーザー情報などを管理する共通サーバー機能です。

本家は標準 API と共通 Router / Handler / Service を提供します。Product 固有の API ルートと処理は Product 側で実装し、拡張登録の仕組みを利用します。

## 共通処理

- `server/api/actions.ts`: 標準 API アクション定義
- `server/core/router.ts`: 共通 Router と拡張ルート登録
- `server/core/handlers/`: 標準 API アクションごとの処理
- `server/core/services/`: ファイルシステムやユーザーリストなどの共通 Service
- `server/adapters/`: Plugin / Express のリクエスト・レスポンス変換
- `server/types/`: リクエスト・レスポンス・実行コンテキストの型

共通 Router は呼び出し元ごとの Context を受け取り、同じ標準 API 処理を実行します。

## 標準 Handler

| Handler             | 役割                                   |
| ------------------- | -------------------------------------- |
| `configHandler`     | 設定ファイルの読み書き・移動・削除     |
| `generatorHandler`  | Generator 設定・パッケージの読み書き   |
| `omikujiHandler`    | おみくじデータの保存                   |
| `gameStateHandler`  | ゲームログ・ゲームステートの記録と取得 |
| `userStatsHandler`  | ユーザー統計・手動ユーザーの管理       |
| `padHandler`        | ポン出しの状態と操作                   |
| `gameConfigHandler` | ゲーム設定ファイルの読み書き           |
| `aiHandler`         | AI 設定の保存と問い合わせ              |
| `teamSettingsHandler` | UsersConsole のチーム設定 API          |

## Product API の拡張

共通 Router の `registerApiRoutes()` は、標準アクション以外の GET / POST ルートを追加登録するための仕組みです。同じメソッド・アクションの重複登録はエラーになります。

Product の登録関数は `products/server/registerPrivateRoutes.ts` から提供され、Plugin 起動時と開発用 Express API 起動時に読み込まれます。登録の多重実行は `server/core/productRoutes.ts` の `registerProductRoutesOnce()` で防ぎます。

Product の Handler / Service / API 定義は Product リポジトリで管理します。本家の標準 Handler に商品固有処理を混在させないでください。

## 本番: OneComme Plugin

`src/plugin/plugin.ts` から Plugin Adapter を経由して共通 Router を呼び出します。OneSDK のリクエストは共通形式へ変換され、Plugin 用 Context で処理されます。

## 開発: Express API

`npm run dev` は `server/start-dev-server.ts` を起動し、開発用 Express API と Vite 開発サーバーを起動します。`server/dev-api.ts` は Express Adapter を通じて共通 Router を利用します。

開発用 API は localhost からのアクセスに限定されます。開発環境では、わんコメに接続しなくても動作確認できるよう、開発専用のモックユーザー関連処理も利用できます。

## 状態と保存

標準 API の保存先やファイル形式は、各 Handler / Service の実装を参照してください。メモリ上で管理する状態とファイルへ保存する状態は、各機能の実装で区別されています。

チーム設定は `teamSettingsService.getTeamSettings()` / `saveTeamSettings()` から読み書きできます。保存先は `server/data/teamSettings.json` で、未保存時は既定値を返します。

関連: [Plugin](./Plugin.md)、[Manager](./Manager.md)
