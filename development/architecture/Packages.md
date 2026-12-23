# Packages

## 役割

配布パッケージの構成・エントリーポイント・ビルド対象を定義し、共通ビルド基盤を使って成果物を生成します。

## 構成

- `packages/index.ts`: ビルドするパッケージの一覧
- `packages/build.ts`: ビルド実行の入口
- `packages/*/`: パッケージ定義とエントリーポイント
- `tools/viteBuild/`: パッケージ構成の解決とビルド処理
- `tools/viteConfig/`: Vite 設定
- `tools/types/ViteBuild.ts`: パッケージ定義の型

## パッケージ定義

各パッケージの `build.ts` は、製品情報とバリエーションを定義し、`definePackage()` に渡します。

パッケージ定義があることと、ビルド対象であることは別です。対象は `packages/index.ts` の配列で管理します。

| バリエーションの指定 | 内容                                        |
| -------------------- | ------------------------------------------- |
| `withGenerator`      | Generator を含める。既定は `true`           |
| `withEditor`         | Editor を含める。既定は `false`             |
| `withConsole`        | Console を含める。既定は `false`            |
| `jsonFileName`       | 読み込むプリセット。`null` はプリセットなし |
| `extraFiles`         | 追加でコピーするファイル                    |

`withGenerator: false` は Console 専用の構成で、`withConsole: true` が必要です。

## エントリーポイント

| ファイル      | 用途                                     |
| ------------- | ---------------------------------------- |
| `main.ts`     | Generator                                |
| `editor.ts`   | Editor                                   |
| `console.ts`  | Console                                  |
| `manifest.ts` | Generator と Editor で利用する機能の定義 |

Generator と Editor は、同じ Manifest を使います。Editor 定義は Manifest から導出します。Console は、必要な画面定義を `console.ts` で指定します。詳細は [Registration](./Registration.md) を参照してください。

## ビルド処理

`npm run build` は `packages/build.ts` を実行し、次の順で処理します。

1. プリセットの meta を同期
2. ビルド設定の解決
3. 型チェックと依存関係チェック(前回の成功時から変更がなければ省略)
4. 対象パッケージの登録検査(`register.test.ts`)
5. 対象パッケージの古い出力を削除
6. 共通ライブラリのビルド
7. パッケージごとに、ビルド、ファイルコピー、README などの生成
8. ZIP 化

成果物は `dist/` に出力します。

## 拡張の境界

`packages/` には、本家で管理するパッケージだけを置きます。

関連: [Registration](./Registration.md)、[Generator](./Generator.md)、[Editor](./Editor.md)
