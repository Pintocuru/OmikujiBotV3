# Manager

## 役割

Manager は、設定ファイルや配信データを API 経由で読み書きするクライアント側の共通機能です。API の受付・データ処理・保存は Server 側が担当します。

本家は共通 API クライアントと標準データ操作を提供します。Product 固有の API サービスや Manager 画面は Product 側で管理します。

## 構成

- `src/manager/ManagerView.vue`: Manager の起動・表示入口
- `src/manager/components/`: Manager の共通画面コンポーネント
- `src/manager/services/`: API 通信サービス
  - `baseApiClient.ts`: 接続先切替、共通 HTTP 通信、エラーハンドリング
  - `configApi.ts`: 設定ファイル
  - `generatorApi.ts`: Generator 設定・パッケージ
  - `omikujiApi.ts`: おみくじデータ
  - `gameConfigApi.ts` / `gameStateApi.ts`: ゲーム設定・状態
  - `userStatsApi.ts`: ユーザー統計
  - `padApi.ts`: ポン出し
  - `aiApi.ts`: AI 設定・問い合わせ
- `src/manager/stores/`: Pinia Store と状態・操作
- `src/manager/composables/`: Manager 画面の補助処理
- `src/manager/types/`: Manager 共通機能の型

## API 通信

各ドメインの API サービスは `BaseApiClient` を利用し、共通の GET / POST 処理とレスポンス処理を行います。

接続先は次の2種類です。

- 本番環境: わんコメ Plugin の API
- 開発環境: Express API

開発環境では API モードを切り替えて接続先を変更できます。本番環境では Plugin に接続します。

## 状態管理

Manager の状態・ゲッター・アクションは Pinia Store で管理します。Store は状態、導出値、操作を分割した composable から構成されます。

## Product との境界

Product 固有の API クライアントや画面は、本家の共通 API クライアント・Server API の拡張点を利用して追加します。本家の `src/manager/services/` に商品固有処理を混在させないでください。

Product 側の実装は [Product の構成資料](https://github.com/Pintocuru/OmikujiBotV3-Product/tree/main/development/architecture) を参照してください。

関連: [Server](./Server.md)、[Plugin](./Plugin.md)
