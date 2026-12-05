# 実装依頼書：JsonMerge の非 i18n 化（分割1）

担当: ChatGPT

## 依頼の概要

Dev 限定の `src/editor/apps/JsonMerge/` を i18n せず、日本語直書きにする。後続の editor i18n 日本語のみ化（分割2）で、JsonMerge の文言ファイルを変換対象から外すための先行作業。

## 対象と進め方

- 前提: console-i18n 反映後の main。console には触れない。
- ベース: main。作業ブランチがなければ main から作成する。

## 必読資料

- `src/editor/apps/JsonMerge/`
- `src/i18n/editor/apps/JsonMergeMessages.ts`
- `src/i18n/editor/apps/index.ts`

## やること

- `jsonMerge.*` のキー参照を、現在の日本語文言の直書きへ置き換える。プレースホルダはテンプレートリテラルなどで組み立て、表示文言と挙動を変えない。
- キー参照は `t('jsonMerge.…')` の直接呼び出しだけではない。`JsonMergeSourceFileSelector.vue` の `scopeLabel` のように、条件式でキーを選ぶ箇所がある。`jsonMerge\.` で検索し、`.vue` と `.ts` の両方を確認する。
- `src/i18n/editor/apps/JsonMergeMessages.ts` を削除し、index の export も外す。
- 不要になった `useI18n` / `t` の import と取得を外す。ただし共有マップの文言を引くために必要な箇所は残す。
- `npm run tsc` と `npm run test` を実行し、結果を報告する。

## やらないこと

- サイドバーや見出しで使う `categories.jsonMerge.label` / `description` の変更。他カテゴリと同じ動的キー参照のため残す。
- `mapText.characterEmotion.*.label` のような共有マップ文言の変更。JsonMerge 専用ではないため i18n のまま残す。
- editor 系の他の文言移行、英語削除、言語設定の変更（分割2で行う）。
- console の i18n の変更。

## 受け入れ条件

- `src/editor/apps/JsonMerge/` に、`jsonMerge.*` を渡すキー参照が残っていない。直接呼び出しと条件式でキーを選ぶ呼び出しの両方を確認している。
- `JsonMergeMessages.ts` が削除され、index の export も外れている。
- JsonMerge 画面の日本語表示と挙動が従来どおりである。
- `categories.jsonMerge.*` と共有マップの文言は残っている。
- `npm run tsc` と `npm run test` の実行結果が報告されている。未実行なら未実行と明記されている。

## 共通条件

- 対象リポジトリ: Pintocuru/OmikujiBotV3（本体）
- 作業ブランチ: `editor-i18n-language-split`（この一式で1本。分割ごとに別ブランチを作らない）
- PR は作らない。作業ブランチへプッシュまでとし、マージは依頼者（ユーザー）が行う。
- 同じブランチに順番に積むため、分割同士を並行して進めない。前の分割のプッシュを確認してから始める。
- 依頼外の既存ファイル・共通定義は変更しない。必要な場合は理由と対象を説明して確認を取る。
- 不明点は推測で進めず、実装前に必要な点だけ質問する。回答済みの点は再質問しない。
- 未実行のテスト・ビルドを実行済みと報告しない。

## 経過の記録（必須）

この作業の経過を、リポジトリ直下の `AGENTS.md` に記録してください。

- 作業を始める前に、`AGENTS.md` に自分の担当作業のセクションを新しく作る。見出しには作業名と作業ブランチ名（`editor-i18n-language-split`）を含める。
- 記録する項目は、状態（着手／進行中／完了／中断）、開始日、やったこと、決めたこと、残っていること、詰まっている点。
- 作業の節目ごとと、作業を止める前には、必ずそのセクションを最新の状態に更新する。
- 他の作業のセクションは編集しない。自分のセクションだけを更新する。
- `AGENTS.md` の変更も、作業ブランチ `editor-i18n-language-split` のプッシュに含める。
