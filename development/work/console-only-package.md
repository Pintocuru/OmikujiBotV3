# Console 専用パッケージと main.ts 必須の問題

## 背景

- Product の `packages/wip/OshikuraChain`（おしくらチェイン）と `packages/wip/WordAlchemy`（WordAlchemy）は、LiveConsole の `game` カテゴリのブラウザゲームで、操作は Console で完結する。Generator（OBS 表示）の UI・レイアウトを持たない。
- この「Console 専用パッケージ」は今回が初めてのパターン。従来のパッケージはすべて Generator を持ち、`main.ts` が存在する前提だった。
- 2026-11-30 に Product 側へ `build.ts` / `console.ts` を用意し、`packages/index.ts` にはコメントアウトで登録した（Product コミット `7afb9af9ef6c576038ed3cba2d2e9fc2d05eda33`）。`main.ts` は用意していない。

## 問題

`tools/viteBuild/core/ConfigResolver.ts` の `resolveVariant` が、バリエーションによらず `main.ts` を必須として解決する。

```ts
entryPoints: {
  main: resolveEntry(dir, 'main.ts'),
  ...(withEditor ? { editor: resolveEntry(dir, 'editor.ts') } : {}),
  ...(withConsole ? { console: resolveEntry(dir, 'console.ts') } : {}),
},
```

`resolveEntry` はファイルが無ければ throw する。そのため、

- Console 専用パッケージを `packages/index.ts` で有効化すると、設定解決の時点で `[Package] main.ts が見つかりません` で失敗する。
- 失敗はそのパッケージだけに閉じない。`packages/build.ts` の `syncPresetMeta` も同じ `resolvePackageBuildConfigs` を使うため、有効化した途端に `build:private` 全体（他のパッケージのビルドも）が止まる。

## 検討事項（案）

1. `PackageVariant` に Generator を持つかどうかを指定できるようにする（例: `withGenerator` のようなフラグ。既定は従来どおり Generator ありで互換を維持する）。
2. Generator なしのときは `entryPoints` に `main` を含めない。あわせて、出力に Generator 用の `index.html` を含めないようにする（`DEFAULT_FILES_TO_COPY` の扱い）。`script.js` は `console.html` も使う共通ローダーのため残す。
3. あわせて確認する点:
   - `ViteRunner` は `entryPoints` を汎用的に回しており、`PostBuildProcessor` も JSON の有無で分岐しているため、この 2 か所は `main` 前提ではなさそう（確認済み）。他に `main` の存在を前提にする処理が残っていないか。
   - `console.html` は `omikujiData.js` を読み込む。`jsonFileName: null` のパッケージは `omikujiData.js` を出さないが、これは OmikujiBot パッケージ（`jsonFileName: null` + `withConsole: true`）の前例があり、Console 専用化で新たに生じる問題ではない。
   - 型チェック（vue-tsc）の対象に `packages` 配下が含まれるため、`main.ts` の無いパッケージでも型エラーにならないこと。

## 対応が終わるまでの運用

- wip の 2 パッケージは Product の `packages/index.ts` でコメントアウトのままにし、有効化しない。
- 課題が直ったら、コメントアウトを外してビルドできることを確認し、この文書を更新する。

## 関連

- [Packages](./../architecture/Packages.md) / [Console](./../architecture/Console.md)
- Product: `products/packages/wip/OshikuraChain/`、`products/packages/wip/WordAlchemy/`
