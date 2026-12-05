# 実装依頼書：console i18n 基盤・シェル・EventPads（分割1）

## 依頼の概要

本体 console の i18n を、`src/i18n/editor` と同じ形へ移す基盤を作る。あわせて、既に中央 i18n を使っているシェルと EventPads を新しいキーへ移行する。全5分割の最初で、後続の UsersConsole、ScoreRecords、GameLog、Product の OshikuraChain はこの形に乗る。

## 対象と進め方

- 対象リポジトリ: Pintocuru/OmikujiBotV3（本体）
- ベース: main
- 作業ブランチ: `console-i18n`（本体の一式で1本。ブランチがなければ main から作成する）
- PR は作らない。プッシュまでとし、マージは依頼者（ユーザー）が行う。
- 前提: なし。

## 必読資料

- 見本: `src/i18n/editor/index.ts`、`src/i18n/editor/shell/index.ts`、`src/i18n/editor/shell/ShellMessages.ts`、`src/i18n/editor/shell/DialogMessages.ts`
- 現行コード: `src/i18n/console/ConsoleMessages.ts`、`src/i18n/console/index.ts`、`src/i18n/consoleI18n.ts`
- 現行コード: `src/console/App.vue`、`src/console/shell/`、`src/console/common/components/StatusNotice.vue`、`src/console/control/EventPads/`、`src/console/maps/ConsoleViewMap.ts`
- Product 側の登録入口は変更しないが、互換性確認のため Product の `src/register/registerPrivate.ts` と `src/i18n/index.ts` の形は把握すること。

## 決まっている形

`src/i18n/editor` と同じ形にする。言語別フォルダ（`ja/`、`en/`）は作らない。

```text
src/i18n/console/
  index.ts
  shell/
    index.ts
    ShellMessages.ts
    DialogMessages.ts
  control/
    index.ts
    EventPadsMessages.ts
  log/
    index.ts
    GameLogMessages.ts
```

- 各文言ファイルは editor と同じく、1ファイルの中で日英を持つ。例: `export const shellMessages = { ja: { shell: {...} }, en: { shell: {...} } }`。
- 分野ごとの `index.ts` は editor と同じく `export * from './ShellMessages'` の形で再エクスポートする。
- ルートの `index.ts` は editor と同じく、分野を `import * as shell from './shell'` の形で取り込み、`messageModules` にまとめる。後続分割では `common/`、`control/UsersConsoleMessages.ts`、`log/ScoreRecordsMessages.ts` を同じ形で追加する。
- キーは機能名から始める。例: `shell.title`、`dialog.cancel`、`eventPads.label`。console 専用の i18n インスタンスなので、`console.*` や `consoleViews.*` の接頭辞は付けない。
- 既存キーの移行先は次のとおり。
  - `console.title`、`console.categories.*`、`console.empty`、`console.loadFailed`、`console.header.*`、`console.server.*`、`console.status.*` → `shell.*` の対応するキー
  - `console.dialog.*` → `dialog.*`
  - `console.eventPads.*` と `console.views.eventPads.label` → `eventPads.*`（画面名は `eventPads.label`）
  - `console.views.gameLog.label` → `gameLog.label`
- `src/i18n/console/ConsoleMessages.ts` は削除する。GameLog 本体の文言は分割4で扱うが、画面名だけはこの分割で `log/GameLogMessages.ts` に置き、分割4で同じファイルへ本体文言を追加する。

## やること

- 上記の配置で `shell/ShellMessages.ts`、`shell/DialogMessages.ts`、`control/EventPadsMessages.ts`、`log/GameLogMessages.ts`（画面名のみ）を作り、既存の日英文言を移す。文言の意味は変えない。
- 分野ごとの `index.ts` とルートの `index.ts`（`messageModules`）を editor と同じ形で作る。`src/i18n/consoleI18n.ts` の初期化方式は変えない。
- `addConsoleMessages` の入力契約は維持する。Product 側は現在、各 export が `{ ja: {...}, en: {...} }` の形のモジュールを渡しており、この分割で Product 側の変更を要求しないこと。既存の `consoleViews.*` キーがそのまま登録され、表示できることを壊さない。
- 呼び出し側のキーを更新する: `src/console/App.vue`、`src/console/shell/ConsoleHeader.vue`、`src/console/shell/ServerStatus.vue`、`src/console/common/components/StatusNotice.vue`、`src/console/control/EventPads/EventPads.vue`、`src/console/control/EventPads/definition.ts`、`src/console/maps/ConsoleViewMap.ts`。
- 日英のキー構造が一致することを確認するテストを追加する。対象は本体 console の文言全体で、後続分割でファイルが増えてもそのまま使える形にする。
- 既存方式に沿ってテストと型チェックを実行する。実行できなかったものは、できなかったと報告する。

## やらないこと

- UsersConsole、ScoreRecords、GameLog 本体の文言移行（分割2〜4で行う）。
- Product 側の変更。
- API エラーメッセージの英訳、数値・日時の整形方式の変更。
- editor 側 i18n の変更。
- 依頼外の既存ファイル・共通定義の変更（必要な場合は理由と対象を説明して確認を取る）。

## 進め方の注意

- 既存の設計・登録方式・命名規則に合わせる。ただし i18n の文言配置とキー命名は、この依頼書の形を正とする。
- 補間は名前付きプレースホルダ（`{count}` など）を使う。位置指定のプレースホルダは使わない。
- 不明点は、推測で進めず、実装前に必要な点だけ質問する（回答済みの点は再質問しない）。

## 受け入れ条件

- `src/i18n/console/` が `src/i18n/editor` と同じ分野別配置になり、言語別フォルダがなく、旧 `ConsoleMessages.ts` が残っていない。
- シェル、StatusNotice、EventPads の表示が日英とも従来どおりで、キーが新しい名前空間になっている。
- `addConsoleMessages` 経由で Product の既存メッセージ（`consoleViews.*`）が従来どおり登録・表示できる。
- 日英キー一致テストが追加され、実行結果が報告されている。
- 型チェックと関連テストの実行結果が報告されている（未実行なら未実行と明記）。

## 経過の記録（必須）

この作業の経過を、リポジトリ直下の `AGENTS.md` に記録してください。これは、作業が途中で止まっても次の担当者が引き継げるようにするためのものです。

- 作業を始める前に、`AGENTS.md` に自分の担当作業のセクションを新しく作る。セクションの見出しには作業名と作業ブランチ名（`console-i18n`）を含める。記録する項目は、状態（着手／進行中／完了／中断）、開始日、やったこと、決めたこと、残っていること、詰まっている点。
- 作業の節目ごとと、作業を止める前には、必ずそのセクションを最新の状態に更新する。
- 他の作業のセクションは編集しない（自分のセクションだけを更新する）。
- `AGENTS.md` の変更も、作業ブランチ `console-i18n` のプッシュに含める。
