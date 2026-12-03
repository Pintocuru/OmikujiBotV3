# Console

## 役割

Console は、配信中の状態やデータをブラウザから確認・操作する共通 Web アプリケーションです。画面の表示・ナビゲーション・テーマ・言語・サーバー接続などの共通基盤を本家が提供します。

商品固有の Console 画面は Product 側で管理します。

## 本家の標準画面

本家の `src/register/registerConsoleViews.ts` で登録する標準画面は次のとおりです。

| 画面         | 用途                       |
| ------------ | -------------------------- |
| EventPads    | ポン出し操作               |
| UsersConsole | ユーザー一覧・ユーザー操作 |
| GameLog      | ゲームログの閲覧           |

この一覧は本家の開発用登録定義です。配布パッケージでは各 `console.ts` が必要な画面を選んで登録します。Product 側の画面は含みません。

## 構成

- `src/console/App.vue`: Console のルート画面
- `src/console/main.ts`: 開発用起動入口
- `src/console/shell/`: 共通ヘッダーなどの画面シェル
- `src/console/composables/`: ナビゲーション、テーマ、言語、サーバー接続など
- `src/console/consoleRegistry.ts`: 画面 loader の Registry
- `src/register/define/defineConsoleView.ts`: Console 画面の定義と登録
- `src/register/registerConsoleViews.ts`: 本家の標準画面一覧

各画面は `definition.ts` でキー、loader、表示メタ情報を定義します。登録された画面だけがナビゲーションに表示されます。

## 起動と登録

- 開発時は `src/console/main.ts` から起動します。Product の開発登録入口が利用できる環境では、Product 側の登録も読み込みます。
- 配布時はパッケージの `console.ts` が `startConsole(views, App)` を呼び、対象画面だけを登録します。
- 画面の並び順は登録配列の順序で決まります。

Console はサーバー API を利用します。Manager と同じく、実際のデータ処理・保存は Server 側が担当します。

Product 固有画面の構成・登録方法は [Product の構成資料](https://github.com/Pintocuru/OmikujiBotV3-Product/tree/main/development/architecture) を参照してください。

関連: [Manager](./Manager.md)、[Server](./Server.md)、[Registration](./Registration.md)
