# 実装依頼書：console i18n 基盤・シェル・EventPads（分割1）

## 依頼の概要

本体 console の i18n を、言語別辞書＋機能別名前空間の一般的な vue-i18n の形へ移す基盤を作る。あわせて、既に中央 i18n を使っているシェルと EventPads を新しいキーへ移行する。全5分割の最初で、後続の UsersConsole、ScoreRecords、GameLog、Product の OshikuraChain はこの形に乗る。

## 対象と進め方

- 対象リポジトリ: Pintocuru/OmikujiBotV3（本体）
- ベース: main
- 作業ブランチ: `console-i18n`（本体の一式で1本。ブランチがなければ main から作成する）
- PR は作らない。プッシュまでとし、マージは依頼者（ユーザー）が行う。
- 前提: なし。

## 必読資料

- 現行コード: `src/i18n/console/ConsoleMessages.ts`、`src/i18n/console/index.ts`、`src/i18n/consoleI18n.ts`
- 現行コード: `src/console/App.vue`、`src/console/shell/`、`src/console/common/components/StatusNotice.vue`、`src/console/control/EventPads/`、`src/console/maps/ConsoleViewMap.ts`
- Product 側の登録入口は変更しないが、互換性確認のため Product の `src/register/registerPrivate.ts` と `src/i18n/index.ts` の形は把握すること。

## 決まっている形

文言ファイルは次の配置にする。ファイル形式は既存に合わせて TypeScript とする。

```text
src/i18n/console/
  index.ts
  ja/
    common.ts
    shell.ts
    eventPads.ts
  en/
    common.ts
    shell.ts
    eventPads.ts
```

- `index.ts` が言語ごとの辞書を組み立て、`messages` として export する。後続分割では `usersConsole.ts`、`scoreRecords.ts`、`gameLog.ts` を ja/en 両方へ追加し、ここへ登録する。
- キーは機能名から始める。例: `shell.title`、`common.dialog.cancel`、`eventPads.label`。console 専用の i18n インスタンスなので、`console.*` や `consoleViews.*` の接頭辞は付けない。
- 既存キーの移行先は次のとおり。
  - `console.title`、`console.categories.*`、`console.empty`、`console.loadFailed`、`console.header.*`、`console.server.*`、`console.status.*` → `shell.*` の対応するキー
  - `console.dialog.*` → `common.dialog.*`
  - `console.eventPads.*` と `console.views.eventPads.label` → `eventPads.*`（画面名は `eventPads.label`）
- `src/i18n/console/ConsoleMessages.ts` は削除する。ただし `console.views.gameLog.label` は分割4で扱うため、この分割では GameLog の画面名が消えないようにすること。移行先は `gameLog.label` とし、分割4までの間も表示できる形にしておくこと（置き場所は `shell.ts` ではなく、分割4で置き換えやすい形を選び、AGENTS.md に記録すること）。

## やること

- 上記の配置で ja/en の `common.ts`、`shell.ts`、`eventPads.ts` を作り、既存の日英文言を移す。文言の意味は変えない。
- `src/i18n/consoleI18n.ts` を新しい `messages` で初期化する。
- `addConsoleMessages` の入力契約は維持する。Product 側は現在、各 export が `{ ja: {...}, en: {...} }` の形のモジュールを渡しており、この分割で Product 側の変更を要求しないこと。既存の `consoleViews.*` キーがそのまま登録され、表示できることを壊さない。
- 呼び出し側のキーを更新する: `src/console/App.vue`、`src/console/shell/ConsoleHeader.vue`、`src/console/shell/ServerStatus.vue`、`src/console/common/components/StatusNotice.vue`、`src/console/control/EventPads/EventPads.vue`、`src/console/control/EventPads/definition.ts`、`src/console/maps/ConsoleViewMap.ts`。
- 日英のキー構造が一致することを確認するテストを追加する。対象は本体 console の辞書全体で、後続分割でファイルが増えてもそのまま使える形にする。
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

- `src/i18n/console/` が言語別・機能別の配置になり、旧 `ConsoleMessages.ts` が残っていない。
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
