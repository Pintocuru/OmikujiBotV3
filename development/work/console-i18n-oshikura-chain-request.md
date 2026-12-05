# 実装依頼書：OshikuraChain の i18n 移行（分割5）

## 依頼の概要

Product の OshikuraChain だけを対象に、画面ローカルの日英オブジェクトを Proxy で切り替える方式を廃止し、本体 console と同じ、`src/i18n/editor` と同じ形の文言ファイルへ移す。日英文言は既にあるので、新規翻訳ではなく移行が中心。全5分割の最後。

## 対象と進め方

- 対象リポジトリ: Pintocuru/OmikujiBotV3-Product（Product）
- ベース: main
- 作業ブランチ: `console-i18n`（Product 側の一式で1本。ブランチがなければ main から作成する）
- PR は作らない。プッシュまでとし、マージは依頼者（ユーザー）が行う。
- 前提: 本体の分割1〜4が本体 main に入り、Product 側の本体参照がそれに追随していること。追随していない場合は着手せず、依頼者に確認する。

## 必読資料

- 現行コード: `src/console/game/OshikuraChain/`（画面、components、composables、definition）
- 現行コード: `src/console/game/OshikuraChain/maps/OshikuraChainMessageMap.ts`（移行元の日英文言と Proxy 方式）
- 現行コード: `src/i18n/console/ConsoleMessages.ts`、`src/i18n/console/index.ts`、`src/i18n/index.ts`、`src/register/registerPrivate.ts`
- 本体の分割1の成果: 本体 `src/i18n/console/` の分野別配置と、`addConsoleMessages` の入力契約（見本は本体 `src/i18n/editor`）

## 決まっている形

- 文言ファイルは Product 側の `src/i18n/console/game/OshikuraChainMessages.ts` の1ファイルで、editor と同じく中で `{ ja: { oshikuraChain: {...} }, en: { oshikuraChain: {...} } }` の形にする。`src/i18n/console/game/index.ts` から再エクスポートし、`src/i18n/console/index.ts` からも再エクスポートする。言語別フォルダは作らない。
- キーは `oshikuraChain.*`。既存 MessageMap の構造（`bar`、`menu`、`comments`、`kinds`、`result`、`record`、`test`）は原則そのまま下に置く。画面名は `oshikuraChain.label`。
- 登録は既存の `addConsoleMessages` 経由のままにする。新しい文言ファイルも、本体の入力契約に合う形で渡すこと。
- 他の Product 画面（Bingo、Amidakuji、WordAlchemy、RollPlay など）の文言とキーは変更しない。既存の `consoleViews.*` キーはそのまま残す。ただし OshikuraChain の画面名だけは `consoleViews.oshikuraChain.label` から `oshikuraChain.label` へ移し、旧キーは消す。
- 関数だった文言は、名前付きプレースホルダの文字列にする。条件分岐や数値の整形は呼び出し側に残す。

## やること

- `OshikuraChainMessages.ts` を作り、既存の日英文言を移す。文言の意味は変えない。使われていない文言があれば、消す前に参照がないことを確認し、AGENTS.md に記録する。
- `src/console/game/OshikuraChain/` 配下の `oshikuraChainMessages` 参照をすべて `useI18n()` の `t()` へ置き換える。対象は components と `useTestComments.ts`。
- `src/console/game/OshikuraChain/definition.ts` の `labelKey` を `oshikuraChain.label` にする。既存の `label` は未翻訳時の表示名として残す。
- `src/i18n/console/ConsoleMessages.ts` から OshikuraChain の画面名を取り除く。他の画面の文言は触らない。
- `src/console/game/OshikuraChain/maps/OshikuraChainMessageMap.ts` を削除する。参照が残っていないことを検索で確認する。
- 日英のキー構造が一致することを確認する。Product 側に既存のテスト方式があればそれに合わせ、なければ OshikuraChain の文言だけを対象にした最小の確認方法を選び、AGENTS.md に記録する。
- 既存方式に沿ってテストと型チェックを実行する。Product のテストは本体側の実行方式（`test:product` など）に合わせる。実行できなかったものは、できなかったと報告する。

## やらないこと

- OshikuraChain 以外の Product 画面の i18n 移行。WordAlchemy の Proxy 方式も今回は触らない。
- 本体側の変更。
- ゲームの仕様・表示内容の変更。文言の意味を変える書き換えもしない。
- 依頼外の既存ファイル・共通定義の変更（必要な場合は理由と対象を説明して確認を取る）。

## 進め方の注意

- 補間は名前付きプレースホルダを使う。複数形が要る文言は vue-i18n の複数形記法を使う。
- 不明点は、推測で進めず、実装前に必要な点だけ質問する（回答済みの点は再質問しない）。

## 受け入れ条件

- OshikuraChain の表示文言がすべて文言ファイル経由になり、日英切り替えで切り替わる。
- タブの画面名が `oshikuraChain.label` 経由になり、旧 `consoleViews.oshikuraChain.label` が残っていない。
- `OshikuraChainMessageMap.ts` と Proxy 方式が削除され、参照が残っていない。
- 他の Product 画面の文言とキーが変更されていない。
- 日英キー一致の確認、型チェック、関連テストの実行結果が報告されている（未実行なら未実行と明記）。

## 経過の記録（必須）

この作業の経過を、リポジトリ直下の `AGENTS.md` に記録してください。これは、作業が途中で止まっても次の担当者が引き継げるようにするためのものです。

- 作業を始める前に、`AGENTS.md` に自分の担当作業のセクションを新しく作る。セクションの見出しには作業名と作業ブランチ名（`console-i18n`）を含める。記録する項目は、状態（着手／進行中／完了／中断）、開始日、やったこと、決めたこと、残っていること、詰まっている点。
- 作業の節目ごとと、作業を止める前には、必ずそのセクションを最新の状態に更新する。
- 他の作業のセクションは編集しない（自分のセクションだけを更新する）。
- `AGENTS.md` の変更も、作業ブランチ `console-i18n` のプッシュに含める。
