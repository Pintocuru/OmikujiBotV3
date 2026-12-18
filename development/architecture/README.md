# アーキテクチャ・構成資料

OmikujiBotV3 本家リポジトリが担当する共通エンジン・基盤機能の開発者向け資料です。

本家と Product は別リポジトリで管理されています。本家は共通機能と拡張用の仕組みを提供し、商品固有の UI・レイアウト・ゲーム・Console 画面・API などは Product 側で管理します。

- 本家: [Pintocuru/OmikujiBotV3](https://github.com/Pintocuru/OmikujiBotV3)
- Product: [Pintocuru/OmikujiBotV3-Product](https://github.com/Pintocuru/OmikujiBotV3-Product)
- Product の構成資料: [Product / development/architecture](https://github.com/Pintocuru/OmikujiBotV3-Product/tree/main/development/architecture)

## 責務の境界

| 本家 (Engine) | Product |
| --- | --- |
| Generator / Editor の共通基盤 | 商品固有の UI・レイアウト |
| UI・レイアウト・ゲームスクリプトの登録機構 | 商品固有のゲームスクリプト |
| 共通 Manager API クライアントと Store | 商品固有の Manager 機能 |
| 共通 Console 基盤と標準画面 | 商品固有の Console 画面 |
| OneComme Plugin と共通 API Router | 商品固有の API ルート・ハンドラー |
| 共通ビルド処理・型・スキーマ | 商品・バリエーションごとの定義や構成 |

本家側の拡張ポイントを利用する Product 側の実装詳細は、Product リポジトリの資料を参照してください。

## ドキュメント一覧

| 資料 | 内容 |
| --- | --- |
| [Generator](./Generator.md) | BOT の起動、イベント処理、UI 表示 |
| [Editor](./Editor.md) | 設定エディターと共通データ編集 |
| [UI](./UI.md) | 本家が提供する標準 UI とレイアウト基盤 |
| [Manager](./Manager.md) | 共通 API クライアントとデータ管理 |
| [Games](./Games.md) | 本家に含まれるゲームスクリプトと実行契約 |
| [Plugin](./Plugin.md) | OneComme Plugin と Product API 拡張の接続点 |
| [Console](./Console.md) | 共通 Console 基盤と標準画面 |
| [Server](./Server.md) | 共通 API Router・Handler・開発用 Express |
| [Packages](./Packages.md) | 本家のパッケージ定義と共通ビルド基盤 |
| [Registration](./Registration.md) | Manifest による登録と Product 拡張の境界 |

## ディレクトリの見方

- `src/`: Generator、Editor、UI、Console、Manager、Plugin などの共通アプリケーションコード
- `server/`: 共通 API 処理と開発用 Express サーバー
- `packages/`: 本家リポジトリで管理するパッケージ定義とエントリーポイント
- `tools/`: ビルドなどの開発ツール
- `products/`: Product リポジトリを参照するサブモジュール。本家のソースコードとは別管理

本家と Product の両方に関わる変更では、どちらの責務に属するかを確認してから編集してください。

## フォルダ構成の規約

Vue コンポーネントを含む機能フォルダでは、入口と内部部品を置き場で読み分けられるようにします。

- フォルダ直下: 入口。フォルダの外から import されるもの
- `components/`: フォルダ内部だけで使う Vue コンポーネント。内部での分類名として機能名フォルダ（`components/Message/` など）を使ってよい
- `composables/`: ロジック（`useXxx.ts`）
- `scripts/`: Vue に依存しないロジック

内部部品の置き場は `components/` に統一し、`parts/` は使わない（既存の `parts/` は順次移行する）。

例外:

- `src/layout/`: `<名前>.layout.ts`（入口）と `<名前>.vue`（loader 先）の対を同じ高さに置く。1 ファイル 1 レイアウト
- `src/common/`: 機能フォルダが小さいため、内部部品もフォルダ直下に置いてよい
- レイヤー名フォルダ（`stores/`、`maps/`、`types/`、`parts/`、`shell/`、`services/` など）: 機能横断で共有される層そのものを表すため、この規約の対象外
- Vue を含まないフォルダ（`engine/`、`games/`、`sdk/`、`types/`、`maps/`、`i18n/`、`register/`）: 機能フォルダ直下が入口になる形でよい
