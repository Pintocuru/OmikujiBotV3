# 実装依頼書：UsersConsole の i18n 移行（分割2）

## 依頼の概要

UsersConsole の日本語 MessageMap を廃止し、分割1で作った editor と同じ形の文言ファイルへ移す。日本語文言は既存のものを移し、英語文言を新規に付ける。全5分割の2番目で、本体の中では最大の分割。

## 対象と進め方

- 対象リポジトリ: Pintocuru/OmikujiBotV3（本体）
- ベース: main
- 作業ブランチ: `console-i18n`（本体の一式で1本。分割1がプッシュ済みの状態から続きを積む）
- PR は作らない。プッシュまでとし、マージは依頼者（ユーザー）が行う。
- 前提: 分割1（基盤・シェル・EventPads）が作業ブランチ `console-i18n` にプッシュ済みであること。

## 必読資料

- 現行コード: `src/console/control/UsersConsole/`（画面、components、composables）
- 現行コード: `src/console/control/UsersConsole/maps/UsersMessageMap.ts`（移行元の日本語文言）
- 現行コード: `src/console/common/maps/DialogMessageMap.ts`（共通ダイアログ文言。分割3で廃止予定だが、この分割で使う分は先に移してよい）
- 分割1の成果: `src/i18n/console/shell/`、`src/i18n/console/control/`、`src/i18n/console/index.ts`（見本は `src/i18n/editor`）

## 決まっている形

- 文言ファイルは `src/i18n/console/control/UsersConsoleMessages.ts` の1ファイルで、editor と同じく中で `{ ja: { usersConsole: {...} }, en: { usersConsole: {...} } }` の形にする。`src/i18n/console/control/index.ts` から再エクスポートする。言語別フォルダは作らない。
- 共通ツールバーの文言は `src/i18n/console/common/CommonMessages.ts` の1ファイルに同じ形で置き、`common/index.ts` から再エクスポートして、ルートの `index.ts` の `messageModules` へ `common` を追加する。
- キーは `usersConsole.*`。既存 MessageMap の構造（`toolbar`、`errors`、`toolbox`、`teamBars`、`teamNameDialog`、`actions`、`scoreRecord`、`reset`、`editor`、`table`、`confirm`）は原則そのまま下に置く。画面名は `usersConsole.label`。
- 次の文言は共通部品として置く。
  - 保存、キャンセル、閉じる → `dialog.save`、`dialog.cancel`、`dialog.close`（`shell/DialogMessages.ts` に追加する）
  - 自動更新、更新 → `common.toolbar.autoRefresh`、`common.toolbar.refresh`
- 関数だった文言は、名前付きプレースホルダの文字列にする。条件分岐や符号の付け方は呼び出し側に残す。例: チーム得点の調整文言は、符号付きの値を呼び出し側で作って渡す。
- 開発専用文言 `src/console/control/UsersConsole/maps/UsersDevMessageMap.ts` は対象外。日本語のまま残す。

## やること

- `UsersConsoleMessages.ts` と `common/CommonMessages.ts`（自動更新、更新）を作り、既存の日本語文言を移して英語文言を付ける。日本語文言の意味は変えない。
- `src/console/control/UsersConsole/` 配下の `usersMessages` 参照をすべて `useI18n()` の `t()` へ置き換える。対象は画面本体と components 一式。
- 共通ダイアログ文言を使う箇所（保存、キャンセル、閉じる）は `dialog.*` へ置き換える。`ModalDialog.vue` の閉じるボタンも含む。
- `src/console/control/UsersConsole/definition.ts` に `labelKey: 'usersConsole.label'` を付ける。既存の `label` は未翻訳時の表示名として残す。
- `src/console/control/UsersConsole/maps/UsersMessageMap.ts` を削除する。参照が残っていないことを検索で確認する。
- 分割1の日英キー一致テストが新しいファイルにも効いていることを確認する。
- 既存方式に沿ってテストと型チェックを実行する。実行できなかったものは、できなかったと報告する。

## やらないこと

- ScoreRecords、GameLog の文言移行（分割3〜4で行う）。`ScoreRecordFields.vue` の入力欄文言も分割3で扱うため、この分割では触らない。
- `DialogMessageMap.ts` 自体の削除（参照が残るため分割3で削除する）。
- 開発専用文言の英訳。
- API エラーメッセージの英訳。操作失敗の文言は、エラー本文を差し込む形のままにする。
- 依頼外の既存ファイル・共通定義の変更（必要な場合は理由と対象を説明して確認を取る）。

## 進め方の注意

- 英語文言は、画面の操作として自然な短い表現にする。日本語の直訳で長くしない。
- 補間は名前付きプレースホルダを使う。複数形が要る文言は vue-i18n の複数形記法を使う。
- 不明点は、推測で進めず、実装前に必要な点だけ質問する（回答済みの点は再質問しない）。

## 受け入れ条件

- UsersConsole の表示文言がすべて文言ファイル経由になり、日英切り替えで画面全体が切り替わる（開発専用文言と、記録入力欄の文言を除く）。
- タブの画面名が英語表示でも切り替わる。
- `UsersMessageMap.ts` が削除され、`usersMessages` の参照が残っていない。
- 日英キー一致テスト、型チェック、関連テストの実行結果が報告されている（未実行なら未実行と明記）。

## 経過の記録（必須）

この作業の経過を、リポジトリ直下の `AGENTS.md` に記録してください。これは、作業が途中で止まっても次の担当者が引き継げるようにするためのものです。

- 作業を始める前に、`AGENTS.md` に自分の担当作業のセクションを新しく作る。セクションの見出しには作業名と作業ブランチ名（`console-i18n`）を含める。記録する項目は、状態（着手／進行中／完了／中断）、開始日、やったこと、決めたこと、残っていること、詰まっている点。
- 作業の節目ごとと、作業を止める前には、必ずそのセクションを最新の状態に更新する。
- 他の作業のセクションは編集しない（自分のセクションだけを更新する）。
- `AGENTS.md` の変更も、作業ブランチ `console-i18n` のプッシュに含める。
