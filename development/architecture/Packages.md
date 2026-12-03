# Packages

## 役割

配布パッケージの構成・エントリーポイント・ビルド対象を定義し、共通ビルド基盤を使って成果物を生成します。

本家リポジトリでは共通ビルド処理と、本家で管理するパッケージ定義を扱います。Product の商品定義・バリエーション・固有ファイルは Product リポジトリで管理します。

## 構成

- `packages/index.ts`: 本家リポジトリでビルドするパッケージの一覧
- `packages/build.ts`: ビルド実行の入口
- `packages/*/`: 本家側のパッケージ定義とエントリーポイント
- `tools/viteBuild/`: パッケージ構成の解決とビルド処理
- `tools/viteConfig/`: Vite 設定
- `tools/types/`: パッケージ定義の型

## パッケージ定義

各パッケージの `build.ts` は、製品情報とバリエーションを定義し、共通の `definePackage()` に渡します。

パッケージ定義が存在することと、現在のビルド対象であることは別です。実際の対象は `packages/index.ts` の配列で管理します。

## エントリーポイント

| ファイル     | 用途      |
| ------------ | --------- |
| `main.ts`    | Generator |
| `editor.ts`  | Editor    |
| `console.ts` | Console   |

各エントリーポイントは、対象パッケージで利用する機能だけを登録します。Editor / Console を含めるかどうかなどの構成は、パッケージのバリエーション定義で指定します。

Generator の登録対象は Manifest で定義します。Editor は Manifest が利用する UI に対応する Editor 定義を渡し、Console は必要な画面定義を個別に渡します。

## ビルド処理

ルートのビルドコマンドは `packages/build.ts` を実行します。ビルド対象を取得し、必要なメタ情報の同期を行った後、共通ビルド処理へ渡します。

共通ビルド基盤は、設定解決、dist の整理、型チェック、各エントリーポイントのビルド、ファイルコピー、生成物の後処理、ZIP 化などを担当します。

## Product との境界

Product 側のパッケージ定義・商品固有のエントリーポイントは Product リポジトリで管理します。本家の `packages/index.ts` や `packages/*/build.ts` に Product 固有の定義を移さないでください。

Product 側のビルド構成は [Product の構成資料](https://github.com/Pintocuru/OmikujiBotV3-Product/tree/main/development/architecture) を参照してください。

関連: [Registration](./Registration.md)、[Generator](./Generator.md)、[Editor](./Editor.md)
