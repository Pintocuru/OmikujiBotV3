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

## 対応内容（2026-12-01）

1. `PackageVariant` に `withGenerator`（既定 `true`）を追加した。`false` のときは `main.ts` を解決しない。`withConsole: true` が必須で、無ければ設定解決で throw する。
2. `withGenerator: false` のパッケージの `index.html` は、`console.html` へ振り分けるだけの入口（`assets/entry/console-gate.html`）にする。file / localhost を区別せず、例外なく `console.html` を開く。
3. `DEFAULT_FILES_TO_COPY` から `index.html` を外し、`GENERATOR_FILES_TO_COPY` / `CONSOLE_GATE_FILES_TO_COPY` に分けた。`script.js` と効果音は `console.html` も使う共通のため残す。
4. `main` を前提にする処理が他に残っていないかを確認した（`ConfigResolver` と `index.html` のコピー以外にはない）。
   - `ViteRunner` は `entryPoints` を汎用的に回しており、`PostBuildProcessor` も JSON の有無で分岐している。`script.js` ローダーも `entry` 名を引数で受けるため、`main` 前提ではない。
   - `console.html` は `omikujiData.js` を読み込む。`jsonFileName: null` のパッケージは `omikujiData.js` を出さないが、OmikujiBot パッケージ（`jsonFileName: null` + `withConsole: true`）の前例があり、Console 専用化で新たに生じる問題ではない。
   - 型チェック（vue-tsc）は `packages` 配下を対象にするだけで、`main.ts` の有無は関係しない。depcruise は `src` のみ対象。

## 未確認

- わんコメのテンプレートとして `custom` フォルダに入れたときの認識。配布は「テンプレートとして入れる」運用にする。
- OBS のブラウザソースでゲームが動くか（実機で試せていない）。動かない場合は、ブラウザで `console.html` を開いてウィンドウキャプチャする。
- 有効化後の `npm run build:private` 全体の確認。

## 関連

- [Packages](./../architecture/Packages.md) / [Console](./../architecture/Console.md)
- Product: `products/packages/wip/OshikuraChain/`、`products/packages/wip/WordAlchemy/`
