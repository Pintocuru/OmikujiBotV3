# アーキテクチャ・構成資料

OmikujiBotV3 本家リポジトリが担当する共通エンジン・基盤機能の開発者向け資料です。

## 責務の境界

本家は共通機能と拡張用の仕組みを提供します。商品固有の機能は、別リポジトリの [Product](https://github.com/Pintocuru/OmikujiBotV3-Product) で管理します。

| 本家 (Engine)                              | Product                           |
| ------------------------------------------ | --------------------------------- |
| Generator / Editor の共通基盤              | 商品固有の UI・レイアウト         |
| UI・レイアウト・ゲームスクリプトの登録機構 | 商品固有のゲームスクリプト        |
| 共通 Manager API クライアントと Store      | 商品固有の Manager 機能           |
| 共通 Console 基盤と標準画面                | 商品固有の Console 画面           |
| OneComme Plugin と共通 API Router          | 商品固有の API ルート・ハンドラー |
| 共通ビルド処理・型・スキーマ               | 商品ごとの定義や構成              |

両方に関わる変更では、どちらの責務かを確認してから編集してください。

## ドキュメント一覧

| 資料                              | 内容                              |
| --------------------------------- | --------------------------------- |
| [Generator](./Generator.md)       | BOT の起動、イベント処理、UI 表示 |
| [Editor](./Editor.md)             | 設定エディターとデータの読み書き  |
| [UI](./UI.md)                     | 標準 UI とレイアウト基盤          |
| [Manager](./Manager.md)           | 共通 API クライアントと状態管理   |
| [Games](./Games.md)               | 標準ゲームスクリプトと実行契約    |
| [Plugin](./Plugin.md)             | わんコメ Plugin と API の接続     |
| [Console](./Console.md)           | 共通 Console 基盤と標準画面       |
| [Server](./Server.md)             | 共通 API、保存先、開発用 Express  |
| [Packages](./Packages.md)         | パッケージ定義とビルド            |
| [Registration](./Registration.md) | Manifest などによる登録の仕組み   |

## ディレクトリの見方

- `src/`: Generator、Editor、UI、Console、Manager、Plugin などの共通アプリケーションコード
- `server/`: 共通 API 処理と開発用 Express サーバー
- `packages/`: 本家で管理するパッケージ定義とエントリーポイント
- `tools/`: ビルドなどの開発ツール
- `assets/`: 成果物にコピーする HTML などの素材
- `development/`: 開発資料(構成、規約、作業資料)
- `products/`: Product リポジトリを参照するサブモジュール

## フォルダ構成の規約

Vue コンポーネントを含む機能フォルダでは、入口と内部部品を置き場で読み分けられるようにします。

- フォルダ直下: 入口。フォルダの外から import するもの
- `components/`: フォルダ内部だけで使う Vue コンポーネント。分類用のサブフォルダ(`components/Message/` など)も使えます
- `composables/`: ロジック(`useXxx.ts`)
- `scripts/`: Vue に依存しないロジック

機能フォルダの内部部品は `components/` に置き、`parts/` は使いません。

例外:

- `src/layout/`: `<名前>.layout.ts`(入口)と `<名前>.vue`(loader 先)を同じ階層に置きます。1ファイル1レイアウトです
- `src/common/`: 機能フォルダが小さいため、内部部品もフォルダ直下に置けます
- レイヤー名フォルダ(`stores/`、`maps/`、`types/`、`parts/`、`shell/`、`services/` など): 機能横断で共有する層のため、対象外です
- Vue を含まないフォルダ(`engine/`、`games/`、`sdk/`、`register/`、`i18n/` など): 機能フォルダ直下を入口にできます
