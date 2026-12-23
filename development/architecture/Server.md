# Server

## 役割

Manager、Generator、Console などからの API リクエストを処理し、設定ファイル・ゲーム状態・ユーザー情報などを管理する共通サーバー機能です。

本家は標準 API と共通 Router / Handler / Service を提供します。

## 共通処理

- `server/api/actions.ts`: 標準 API アクション定義(クライアントと共有)
- `server/core/router.ts`: 共通 Router と拡張ルート登録
- `server/core/handlers/`: 標準 API アクションごとの処理
- `server/core/services/`: ファイルシステムやユーザーリストなどの共通 Service
- `server/adapters/`: Plugin / Express のリクエスト・レスポンス変換
- `server/types/`: リクエスト・レスポンス・実行コンテキストの型

共通 Router は呼び出し元ごとの Context を受け取り、同じ標準 API 処理を実行します。

## 標準 Handler

| Handler               | 役割                                                                 |
| --------------------- | -------------------------------------------------------------------- |
| `configHandler`       | 設定ファイルの一覧・読み書き・移動・削除                             |
| `generatorHandler`    | Generator 設定・パッケージの管理                                     |
| `omikujiHandler`      | おみくじデータの保存                                                 |
| `gameStateHandler`    | ゲームログ・ゲームステートの記録と取得                               |
| `userStatsHandler`    | ユーザー統計・手動ユーザー・優勝・チーム得点の管理、得点の記録の保存 |
| `scoreRecordHandler`  | 得点・チームの記録の一覧・修正・削除                                 |
| `padHandler`          | ポン出しの状態と操作                                                 |
| `gameConfigHandler`   | ゲーム設定ファイルの読み書き                                         |
| `aiHandler`           | AI 設定の保存と問い合わせ                                            |
| `teamSettingsHandler` | UsersConsole のチーム設定                                            |

## API の拡張

`registerApiRoutes()` で、標準アクション以外の GET / POST ルートを追加できます。同じメソッド・アクションの重複登録はエラーになります。

登録関数の多重実行は、`server/core/productRoutes.ts` の `registerProductRoutesOnce()` で防ぎます。標準 Handler には、商品固有の処理を置きません。

## 本番: OneComme Plugin

`src/plugin/plugin.ts` から Plugin Adapter を経由して共通 Router を呼び出します。OneSDK のリクエストは共通形式へ変換され、Plugin 用 Context で処理されます。

## 開発: Express API

`npm run dev` は `server/start-dev-server.ts` を起動し、開発用 Express API と Vite 開発サーバーを立ち上げます。`server/dev-api.ts` は Express Adapter を通じて共通 Router を利用します。

開発用 API は localhost からのアクセスに限定されます。わんコメに接続しなくても確認できるよう、ダミーユーザーを用意しています。ダミーデータを追加するアクションは開発サーバー専用です。

## 状態と保存

状態には、メモリ上で管理するものとファイルに保存するものがあります。主な保存先は `server/` 配下の次の場所です。定義は `server/core/constants.ts` にあります。

| 保存先                        | 内容                         |
| ----------------------------- | ---------------------------- |
| `presets/`                    | 編集する設定ファイル         |
| `generator.json`、`packages/` | Generator 設定               |
| `data/streams/`               | 配信ごとのゲームステート     |
| `data/stream-activity/`       | 配信ごとのユーザー活動       |
| `data/game-configs/`          | ゲーム設定                   |
| `data/userStats.json`         | 手動操作したユーザー統計     |
| `data/teamSettings.json`      | チーム設定(未保存時は既定値) |
| `data/score-records.json`     | 得点・チームの記録           |
| `data/ai-settings.json`       | AI の接続先                  |

`ai-settings.json` は API キーを含むため、画面・ログ・配布物・Git に出しません。

関連: [Plugin](./Plugin.md)、[Manager](./Manager.md)
