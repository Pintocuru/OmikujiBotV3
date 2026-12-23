# Manager

## 役割

Manager は、設定ファイルや配信データを API 経由で読み書きするクライアント側の共通機能です。API の受付・データ処理・保存は Server 側が担当します。

API サービスは、Editor、Generator、Console などから共通で利用します。

## 構成

- `src/manager/ManagerView.vue`: エディター上部バーの「開く」ボタン
- `src/manager/components/`: データ選択ダイアログなどの画面部品
- `src/manager/services/`: API 通信サービス
  - `baseApiClient.ts`: 接続先切替、共通 HTTP 通信、エラーハンドリング
  - `apiServiceUtils.ts`: レスポンス整形やエラーメッセージなどの補助処理
  - `configApi.ts`: 設定ファイル(プリセット)
  - `generatorApi.ts`: Generator 設定・パッケージ
  - `omikujiApi.ts`: おみくじデータ
  - `gameConfigApi.ts` / `gameStateApi.ts`: ゲーム設定・状態
  - `userStatsApi.ts`: ユーザー統計
  - `scoreRecordApi.ts`: 得点・チームの記録
  - `teamSettingsApi.ts`: チーム設定
  - `padApi.ts`: ポン出し
  - `aiApi.ts`: AI 設定・問い合わせ
- `src/manager/stores/`: Pinia Store と状態・操作
- `src/manager/composables/`: ローカルデータやパッケージを開く処理
- `src/manager/types/`: Manager 共通機能の型

## 開く操作

サーバー接続時は、保存済みデータの選択ダイアログを表示します。未接続時は `omikujiData.js` を直接開きます。

## API 通信

各ドメインの API サービスは `BaseApiClient` を継承し、共通の GET / POST 処理とレスポンス処理を使います。アクション名は `server/api/actions.ts` で定義します。

接続先は次の2種類です。

- 本番環境: わんコメ Plugin の API
- 開発環境: Express API

開発環境では接続先を切り替えられます。切り替えは、すべての API サービスに反映されます。本番環境では Plugin に接続します。

接続できない場合は `ConnectionError`、API が正常以外のコードを返した場合は `ApiError` として扱います。

## 状態管理

Manager の状態・ゲッター・アクションは Pinia Store で管理します。Store は状態、導出値、操作を分割した composable から構成されます。

## 拡張の境界

`src/manager/services/` には、商品固有の処理を置きません。商品固有の API は、共通の API クライアントと Server API の拡張点を利用して追加します。

関連: [Server](./Server.md)、[Plugin](./Plugin.md)
