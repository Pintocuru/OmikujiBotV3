# Console

## 役割

Console は、配信中の状態やデータをブラウザから確認・操作する Web アプリケーションです。利用にはサーバー(プラグイン、または開発用 API)が必要です。画面の表示・ナビゲーション・テーマ・言語・サーバー接続などの共通基盤を本家が提供します。

## 本家の標準画面

`src/register/manifest/coreManifest.ts` の `coreConsoleViews` で定義します。

| 画面         | 用途                       |
| ------------ | -------------------------- |
| EventPads    | ポン出し操作               |
| UsersConsole | ユーザー一覧・ユーザー操作 |
| GameLog      | ゲームログの閲覧           |
| ScoreRecords | 得点・チームの記録         |

この一覧は開発用の全画面です。配布パッケージでは、各 `console.ts` が必要な画面を選びます。

## 構成

- `src/console/App.vue`: Console のルート画面
- `src/console/main.ts`: 開発用起動入口
- `src/console/control/`: 配信中の操作画面
- `src/console/log/`: 記録の閲覧画面
- `src/console/shell/`: 共通ヘッダーなどの画面シェル
- `src/console/common/`: 画面間で共有する部品とロジック
- `src/console/composables/`: ナビゲーション、テーマ、言語、サーバー接続など
- `src/console/consoleRegistry.ts`: 画面 loader の Registry
- `src/console/maps/ConsoleViewMap.ts`: 画面の表示メタ情報とカテゴリ
- `src/register/define/defineConsoleView.ts`: Console 画面の定義と登録
- `src/register/start/startConsole.ts`: 配布時の起動処理

## 起動と登録

- 開発時は `console.html` から `src/console/main.ts` を起動し、`coreConsoleViews` を登録します。
- 配布時はパッケージの `console.ts` が `startConsole(views, App)` を呼びます。
- Console を同梱するには、パッケージのビルド定義で `withConsole: true` を指定します。
- 各画面は `definition.ts` でキー、loader、表示メタ情報を定義します。登録された画面だけがナビゲーションの対象です。
- 画面の並び順は、登録配列の順序で決まります。

## 画面の表示

- `launch: 'embedded'` の画面は、同じページ内に表示します。
- `launch: 'window'` の画面は別ウィンドウで開きます。サーバー接続中だけナビゲーションに表示します。
- URL のハッシュに画面のキーを指定すると、その画面を開きます。

## サーバーと設定

- データの取得・操作は `src/manager/services/` の API クライアントを通します。処理と保存は Server 側が担当します。
- 接続状態は定期的に確認します。開発時は、プラグインと開発用 API を切り替えられます。
- 表示言語は日本語と英語です。言語とテーマの選択はブラウザに保存します。

関連: [Manager](./Manager.md)、[Server](./Server.md)、[Registration](./Registration.md)
