# コードレビュー進捗・初回調査結果

## 対象

- リポジトリ: `Pintocuru/OmikujiBotV3`
- ブランチ: `main`
- 確認時点: 2026-11-29
- 基準バージョン: `3.0.0-beta4`

## 1. 現状把握

### 主要な構成

| パス | 現在確認できた役割・内容 |
|---|---|
| `src/common` | 共通機能、EntryCore、ダイアログ、通知、データ移行、プリセット関連など |
| `src/console` | 配信コンソール |
| `src/editor` | エディター |
| `src/engine` | おみくじ結果生成、変数・プレースホルダー、ゲームスクリプト実行など |
| `src/games` | ゲーム機能 |
| `src/generator` | ジェネレーター画面 |
| `src/i18n` | 共通・Editor・Console・Manager・UI・Game の翻訳 |
| `src/layout` | レイアウト機能 |
| `src/manager` | Manager 画面、コンポーネント、サービス、ストア |
| `src/maps` | 各種マップ定義 |
| `src/plugin` | わんコメ用プラグイン入口 |
| `src/register` | UI、レイアウト、ゲームスクリプト、Console View などの登録 |
| `src/sdk` | OneSDK との接続、投稿、制御、購読関連 |
| `src/types` | OmikujiData、Engine、Generator、UI、Console などの型 |
| `src/ui` | Bot、Comment、Common、Game の UI |
| `server` | 開発サーバー、API、プリセット、アダプター |
| `packages` | 配布パッケージのビルド定義 |
| `tools` | Vite 設定、ビルド、型、ファイル名、依存関係確認など |
| `products` | `OmikujiBotV3-Product` の Git サブモジュール |

### 分離構成の確認

- `.gitmodules` で `products` が `Pintocuru/OmikujiBotV3-Product` を参照していることを確認。
- `src/main.ts` は開発時に Product 側の `registerAllPrivate` を呼び、本番時は本家の `registerAll` を呼ぶ構成。
- `package.json` の `build:private` は Product 側のパッケージビルドを参照。
- `AGENTS.md` は見出しのみで、追加の作業ルールは記載されていない。

## 2. 直近の変更履歴から分かったこと

2026-11-29 の履歴では、次の整理・変更が行われている。

- Editor の DataPacks 機能を複数コミットに分けて削除。
- `fullBuild` フラグと関連する `fullBuild.ts` を削除。
- OmikujiBot / GouseiSuika / HondaJanken / StrawberryChocolate のパッケージ定義を追加・整理。
- パッケージの配置を `packages/OmikujiBot` などの直下構成へ移動。
- その後、JSON マージ機能と Editor UI を追加。
- 認証フローの null pointer 対応を追加。

特にパッケージ配置変更後の参照更新に、確認すべき不整合が見つかった。

## 3. 指摘事項

### CR-001: パッケージビルドの import 先が現行ディレクトリ構成と一致しない

<badge color="danger">High</badge> <badge color="success">確認済み</badge>

**対象ファイル**

- `packages/index.ts`
- `packages/build.ts`

**確認した内容**

`packages/index.ts` は、次の旧パスからビルド定義を import している。

- `./common/OmikujiBot/build`
- `./common/StrawberryChocolate/build`
- `./2026-Q4/GouseiSuika/build`

しかし、現在の GitHub 上の配置は次のとおり。

- `packages/OmikujiBot/build.ts`
- `packages/StrawberryChocolate/build.ts`
- `packages/GouseiSuika/build.ts`

旧パスの `packages/common` と `packages/2026-Q4` は GitHub Contents API で 404 となり、現行配置には存在しないことを確認した。

さらに、`packages/build.ts` は `packages/index.ts` を import している。コメントアウトされている StrawberryChocolate と GouseiSuika も静的 import 自体は残っているため、配列から除外されていても解決対象になる。

**影響**

`npm run build` の実行時に `packages/index.ts` のモジュール解決が失敗する可能性が高い。静的 import の参照先が存在しないため、ビルド開始前に失敗する構成になっている。

**根拠**

- `package.json` の `build` は `tsx packages/build.ts`。
- `packages/build.ts` は `./index` を import。
- `packages/index.ts` の import 先が現行ディレクトリと不一致。
- 2026-11-29 のコミット `be3d8740` でパッケージ定義の配置が直下構成に変更されている一方、`packages/index.ts` はその後の現行状態でも旧パスを参照している。

**対応案**

`packages/index.ts` の import パスを現行配置に合わせる。

**未実施事項**

このレビューではコード修正および `npm run build` の実行は行っていない。GitHub 上のファイル配置と import 経路に基づく静的確認である。

## 4. 今回の確認範囲と次の作業

今回確認したのは主にリポジトリ構成、分離方式、直近の履歴、パッケージビルドの入口まで。

次は以下を順に確認する。

1. `src/register` と各機能の登録経路
2. `src/types` と `src/engine` の責務・依存関係
3. `src/ui`、`src/games` の構成と共通化
4. `src/common`、`src/sdk`、`src/manager` の依存関係
5. 不使用コード・重複定義・不要依存

今回の CR-001 は、修正方針の判断待ちとする。
