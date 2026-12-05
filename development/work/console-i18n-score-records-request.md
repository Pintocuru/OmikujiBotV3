# 実装依頼書：ScoreRecords と共通部品の i18n 移行（分割3）

## 依頼の概要

ScoreRecords の日本語 MessageMap と、共通部品の日本語 MessageMap（ダイアログ、記録入力欄）を廃止し、分割1で作った editor と同じ形の文言ファイルへ移す。日本語文言は既存のものを移し、英語文言を新規に付ける。全5分割の3番目。

## 対象と進め方

- 対象リポジトリ: Pintocuru/OmikujiBotV3（本体）
- ベース: main
- 作業ブランチ: `console-i18n`（本体の一式で1本。分割2がプッシュ済みの状態から続きを積む）
- PR は作らない。プッシュまでとし、マージは依頼者（ユーザー）が行う。
- 前提: 分割2（UsersConsole）が作業ブランチ `console-i18n` にプッシュ済みであること。

## 必読資料

- 現行コード: `src/console/log/ScoreRecords/`（画面、components、composables）
- 現行コード: `src/console/log/ScoreRecords/maps/ScoreRecordsMessageMap.ts`（移行元の日本語文言）
- 現行コード: `src/console/common/components/ScoreRecordFields.vue`、`src/console/common/maps/ScoreRecordFieldsMessageMap.ts`、`src/console/common/maps/DialogMessageMap.ts`
- 分割1〜2の成果: `src/i18n/console/shell/`、`src/i18n/console/control/`、`src/i18n/console/log/`、`src/i18n/console/index.ts`（見本は `src/i18n/editor`）

## 決まっている形

- 文言ファイルは `src/i18n/console/log/ScoreRecordsMessages.ts` の1ファイルで、editor と同じく中で `{ ja: { scoreRecords: {...} }, en: { scoreRecords: {...} } }` の形にする。`src/i18n/console/log/index.ts` から再エクスポートする。言語別フォルダは作らない。
- 共通部品の文言は、分割2で作った `src/i18n/console/common/CommonMessages.ts` へ追加する。
- キーは `scoreRecords.*`。既存 MessageMap の構造（`list`、`body`、`record`、`editDialog`、`errors`）は原則そのまま下に置く。画面名は `scoreRecords.label`。
- 記録入力欄の文言は `common.scoreRecordFields.*` に置く（UsersConsole の「記録してリセット」と ScoreRecords の「記録を修正」で共有するため）。
- ツールバーの文言（エラー、更新時刻）は `common.toolbar.*` に追加する。自動更新と更新は分割2で追加済みのはずなので、重複して作らない。
- 関数だった文言は、名前付きプレースホルダの文字列にする。タイトルが空のときの表示のような条件分岐は呼び出し側に残し、必要ならキーを使い分ける。
- 保存、キャンセルは分割2で追加した `dialog.*` を使う。`editDialog` の中に重複して持たない。

## やること

- `ScoreRecordsMessages.ts` を作り、`common/CommonMessages.ts` へ記録入力欄とツールバーの文言を追加して、既存の日本語文言を移し英語文言を付ける。日本語文言の意味は変えない。
- `src/console/log/ScoreRecords/` 配下の `scoreRecordsMessages` 参照をすべて `useI18n()` の `t()` へ置き換える。
- `ScoreRecordsToolbar.vue` の直書き文言を `common.toolbar.*` へ置き換える。
- `ScoreRecordFields.vue` の文言を `common.scoreRecordFields.*` へ置き換える。
- `src/console/log/ScoreRecords/definition.ts` に `labelKey: 'scoreRecords.label'` を付ける。既存の `label` は未翻訳時の表示名として残す。
- 次のファイルを削除し、参照が残っていないことを検索で確認する。
  - `src/console/log/ScoreRecords/maps/ScoreRecordsMessageMap.ts`
  - `src/console/common/maps/ScoreRecordFieldsMessageMap.ts`
  - `src/console/common/maps/DialogMessageMap.ts`
- 分割1の日英キー一致テストが新しいファイルにも効いていることを確認する。
- 既存方式に沿ってテストと型チェックを実行する。実行できなかったものは、できなかったと報告する。

## やらないこと

- GameLog の文言移行（分割4で行う）。
- API エラーメッセージの英訳。操作失敗の文言は、エラー本文を差し込む形のままにする。
- 数値・日時の整形方式の変更。
- 依頼外の既存ファイル・共通定義の変更（必要な場合は理由と対象を説明して確認を取る）。

## 進め方の注意

- 英語文言は、画面の操作として自然な短い表現にする。日本語の直訳で長くしない。
- 補間は名前付きプレースホルダを使う。複数形が要る文言は vue-i18n の複数形記法を使う。
- 不明点は、推測で進めず、実装前に必要な点だけ質問する（回答済みの点は再質問しない）。

## 受け入れ条件

- ScoreRecords と記録入力欄の表示文言がすべて文言ファイル経由になり、日英切り替えで切り替わる。
- タブの画面名が英語表示でも切り替わる。
- 上記3つの MessageMap が削除され、参照が残っていない。
- 日英キー一致テスト、型チェック、関連テストの実行結果が報告されている（未実行なら未実行と明記）。

## 経過の記録（必須）

この作業の経過を、リポジトリ直下の `AGENTS.md` に記録してください。これは、作業が途中で止まっても次の担当者が引き継げるようにするためのものです。

- 作業を始める前に、`AGENTS.md` に自分の担当作業のセクションを新しく作る。セクションの見出しには作業名と作業ブランチ名（`console-i18n`）を含める。記録する項目は、状態（着手／進行中／完了／中断）、開始日、やったこと、決めたこと、残っていること、詰まっている点。
- 作業の節目ごとと、作業を止める前には、必ずそのセクションを最新の状態に更新する。
- 他の作業のセクションは編集しない（自分のセクションだけを更新する）。
- `AGENTS.md` の変更も、作業ブランチ `console-i18n` のプッシュに含める。
