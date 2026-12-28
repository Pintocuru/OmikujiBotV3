[English](README.md) | 日本語

# おみくじBOT

![OmikujiBot](assets/OmikujiBot_logo.webp)

OmikujiBotは、配信向けアプリ「わんコメ」で動作するアプリケーションを構築・提供するソフトウェアです。
共通の OmikujiBot エンジンは、Generator、Console、Plugin をはじめとする各種コンポーネントや共通機能で構成され、配布パッケージごとに用途や機能が異なります。Plugin を必要とせず Generator 単体で動作するパッケージもあれば、Plugin とサーバーを利用して Console などの機能を提供するパッケージもあります。

## 構成

### Generator : 表示・生成機能 (`src/generator`)

設定データを読み込み、コメントやタイマーなどのイベントを処理します。トリガー条件に応じて抽選や各種処理を実行し、配信画面に表示するメッセージなどを生成します。Generator は Plugin がなくても利用できます。

[詳細: Generator](development/architecture/Generator.md)

### Editor : 設定エディター (`src/editor`)

Generatorが使用する設定データをGUIで作成・編集します。おみくじ、イベント、トリガー、キャラクター、UIなどを設定できます。

[詳細: Editor](development/architecture/Editor.md)

### UI : 配信画面UI (`src/ui`)

コメント吹き出し、ランキング、カウンターなど、配信画面に表示するUIコンポーネントを提供します。役割別フォルダ(`bot/`, `comment/`, `counter/`, `game/`, `user/`)に分類されています。レイアウトは `src/layout` で定義します。

[詳細: UI](development/architecture/UI.md)

### Manager : データマネージャー (`src/manager`)

EditorやGenerator、Consoleが利用する設定ファイルや配信データを、サーバーAPI経由で管理します。

[詳細: Manager](development/architecture/Manager.md)

### Games : ゲームスクリプト (`src/games`)

Generatorから実行されるゲーム・ツール用スクリプトです。実行結果をステップとして返します。

[詳細: Games](development/architecture/Games.md)

### Plugin : わんコメプラグイン (`src/plugin`)

OmikujiBot 専用のわんコメプラグインです。コメントしたユーザーや配信ごとの活動を記録し、Generator・Editor・Console が利用するサーバー API を提供します。

[詳細: Plugin](development/architecture/Plugin.md)

### Console : 操作・管理環境 (`src/console`)

ユーザー管理、Generator の情報閲覧、ゲームなどをブラウザから操作・管理する汎用 Web アプリです。利用には Plugin とサーバーが必要です。

[詳細: Console](development/architecture/Console.md)

### Server : サーバー処理 (`server`)

わんコメプラグインと開発用Expressサーバーから共通利用されるAPI処理を提供します。開発時にはExpress APIサーバーとVite開発サーバーを起動します。

[詳細: Server](development/architecture/Server.md)

### Packages : 配布パッケージ (`packages`)

製品ごとの構成やエントリーポイント、ビルド対象を定義します。Generator・Editor・Consoleなどを製品に応じて組み合わせ、Viteでビルドします。

[詳細: Packages](development/architecture/Packages.md)

## ディレクトリ構造

| ディレクトリ   | 内容                                     |
| -------------- | ---------------------------------------- |
| `src/`         | アプリケーションのソースコード           |
| `packages/`    | 配布パッケージの定義とエントリーポイント |
| `tools/`       | ビルド、各種チェックなどの開発ツール     |
| `docs/`        | 利用者向けドキュメントのテンプレート     |
| `development/` | 開発者向けドキュメント(構成、規約)       |
| `assets/`      | ロゴ、エントリー HTML、スタイル          |
| `server/`      | 共通API処理と開発用Expressサーバー       |

### `src` の中身

| ディレクトリ | 内容                                                       |
| ------------ | ---------------------------------------------------------- |
| `generator/` | BOT本体の初期化、イベント処理、状態管理                    |
| `editor/`    | 設定エディター                                             |
| `engine/`    | おみくじ抽選、ステップ実行、プレースホルダーなどの処理基盤 |
| `games/`     | ゲーム・ツール用スクリプト                                 |
| `ui/`        | 配信画面UI、UIごとの編集画面                               |
| `layout/`    | 複数のUIを組み合わせる画面レイアウト                       |
| `plugin/`    | わんコメプラグイン                                         |
| `manager/`   | データ管理画面とAPIクライアント                            |
| `console/`   | Console                                                    |
| `register/`  | UI・ゲーム・Console 画面の登録と起動                       |
| `sdk/`       | わんコメとの接続、コメント購読、投稿                       |
| `common/`    | 複数機能で共有する処理                                     |
| `maps/`      | UI表示や選択肢などの定義マップ                             |
| `i18n/`      | 多言語対応                                                 |
| `types/`     | Zodスキーマ・型定義                                        |

開発者向けの詳細は [アーキテクチャ資料](development/architecture/README.md) を参照してください。

## セットアップ

Node.js が必要です。

```bash
git clone https://github.com/Pintocuru/OmikujiBotV3.git
cd OmikujiBotV3
npm install
npm run dev
```

`npm run dev` は、開発用 API サーバー(ポート 3001)と Vite 開発サーバーを起動します。エディターは Vite が表示する URL で開きます。

| コマンド        | 内容                                               |
| --------------- | -------------------------------------------------- |
| `npm run check` | 型・依存関係・テスト・lint の確認(lint は自動修正) |
| `npm run test`  | テスト                                             |
| `npm run build` | `packages/index.ts` で選んだパッケージのビルド     |

`products/` サブモジュールは作者専用の追加商品です。取得しなくても本体は開発・ビルドできます。

## 配布と関連リポジトリ

- [おみくじBOTプラグインV3（BOOTH）](https://pintocuru.booth.pm/items/9259437)
- [OmikujiBotV3-Docs（ドキュメント）](https://github.com/Pintocuru/OmikujiBotV3-Docs)

## ライセンス

- ソースコード：[Apache License 2.0](LICENSE)
- 同梱の音声・画像：[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)（画像はAI生成物または自作）
- わんコメ（OneComme）由来の部分：[MIT License](src/plugin/LICENSE-MIT)
- StrawberryChocolate のプリセット：CC BY 4.0
  （表示名：Pintocuru(せすじピンとしてます)）
