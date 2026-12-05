# 実装依頼書：Product editor i18n の日本語のみ化と言語別フォルダ移行（分割4）

担当: ChatGPT

## 依頼の概要

Product の editor maps・ui の文言を、日本語のみを `ja/` フォルダへ置く形へ移行する。既存の英語文言はすべて削除し、`en/` フォルダは作らない。分割2で本体に作られた登録方式に合わせる。

## 対象と進め方

- 前提: 本体分割1〜3が main に入り、Product 側の本体参照が追随していること。追随していない場合は着手せず、依頼者に確認すること。
- ベース: Product の main。作業ブランチがなければ main から作成する。

## 対象範囲

- `src/i18n/editor/maps/` 配下の文言ファイル
- `src/i18n/ui/` 配下の文言ファイル
- `src/i18n/index.ts` の `privateMessages`
- 上記に伴う index と import

確認時点の規模は、文言ファイル14件・約2,300行。

## 対象外

- console の i18n。`src/i18n/console/`、`privateConsoleMessages` は変更しない。
- 本体の変更。
- 韓国語・中文・タイ語の翻訳追加、新しい対応ロケールの追加。
- 日本語キーの改名、名前空間の整理、日本語文言の修正。
- 英語文言の保存用ファイルへの退避、再翻訳、未訳補完。
- 未使用キー候補の調査（分割5で行う）。

## 必読資料

- Product: `src/i18n/index.ts`、`src/i18n/editor/maps/index.ts`、`src/i18n/ui/index.ts`、`src/register/registerPrivate.ts`
- 本体: `src/i18n/mergeLocaleMessages.ts`、`src/i18n/editorI18n.ts`、`src/i18n/editor/index.ts`（分割2で決まった形の確認用。本体は変更しない）

## 決まっている形

- 配置は `src/i18n/editor/ja/maps/` と `src/i18n/ui/ja/` とする。`en/` は作らない。
- ファイル名と export 名は原則維持する。`ja` の言語ラッパーを外し、`en` の内容は捨てる。
- `as const`、日本語文言中のプレースホルダ、改行、エスケープ、コメント、キー順序は原則維持する。ファイル冒頭のパス表記コメントがある場合は新しいパスに合わせる。
- 英語だけに存在するキーがあっても、日本語側へ移さない。末端キーで数え、件数と代表例だけを報告する。
- `ja/` 配下の文言ファイルは、文言オブジェクト以外を export しない。
- `privateMessages` は、本体の新しい `addMessages` にそのまま渡せる `LocaleMessages[]` にする。

```ts
// Product: src/i18n/index.ts の目安
import * as maps from './editor/ja/maps'
import * as ui from './ui/ja'
import * as consoleMessages from './console'
import { mergeMessageModules, type LocaleMessages } from '@/i18n/mergeLocaleMessages'

export const privateMessages: LocaleMessages[] = [
  { ja: mergeMessageModules([maps]) },
  { ja: mergeMessageModules([ui]) },
]
export const privateConsoleMessages = { productConsole: consoleMessages } // 変更しない
```

## 作業手順

### 1. 変換前のスナップショットを作る

- 変換前に、Product 単体の editor 系の日本語メッセージを組み立て、キー順を正規化した JSON として保存する。
- 英語メッセージは、英語だけに存在する末端キーの件数と代表例を報告するために数えるだけで、保存用ファイルへ退避しない。
- スナップショットは検証用の一時ファイルとし、リポジトリへコミットしない。

### 2. 変換スクリプトで一括変換する

- 文言ファイルは手作業で移さない。TypeScript の AST または同等の構文解析を使い、`ja` のオブジェクトを正確に切り出す変換スクリプトを作る。`en` のオブジェクトは出力しない。
- スクリプトは対象ファイル一覧を明示し、想定外の形のファイルがあれば変換せずにエラーで止まるようにする。
- 変換スクリプト自体は原則コミットしない。再利用価値があると判断した場合は、置き場所と理由を `AGENTS.md` に記録して依頼者に確認する。
- 変換後に旧配置の文言ファイルと旧フォルダを削除する。

### 3. 登録方式を更新する

- `privateMessages` を `LocaleMessages[]` に合わせる。
- `ja/` 配下の各 export がプレーンなオブジェクトであることを確認する小さなテストを追加する。
- console 用の `privateConsoleMessages` は変更しない。

### 4. 変換前後で一致を検証する

- 変換後の日本語メッセージを組み立て、変換前スナップショットと深い一致を取る。
- 日本語キーの追加・削除・改名、日本語文言の変更がないことを確認する。
- 英語だけに存在した末端キーがあれば、件数と代表例を報告する。日本語側へは移さない。
- 対象範囲に `en/` フォルダ、英語文言ファイル、`en` の言語ラッパーが残っていないことを検索で確認する。
- 旧形式の `{ ja: {...}, en: {...} }` を持つ文言ファイルが対象範囲に残っていないことを検索で確認する。

### 5. テストと型チェック

本体側で次を実行し、結果を報告する。

- `npm run tsc`
- `npm run test`
- `npm run test:product`

実行できなかったものは、できなかったと報告する。

## やらないこと

- console の i18n 移行と、console ファイルの変更。
- 新しい言語の追加、英語の再翻訳、未訳補完。
- 日本語キーや日本語文言の整理・修正。
- 画面側の `t()` 呼び出しの変更。ただし文言オブジェクトを直接 import しているテストなど、配置変更で壊れる参照の追随は行う。

## 受け入れ条件

- Product の editor maps・ui の文言が `ja/` フォルダに置かれ、`en/` フォルダがない。
- 対象範囲に、1ファイルで日英を持つ旧形式の文言ファイルや英語文言が残っていない。
- 変換前後の日本語メッセージが深く一致し、日本語キーと日本語文言が変わっていない。
- `privateMessages` が `LocaleMessages[]` になっている。
- `ja/` 配下の export がすべてメッセージオブジェクトであることがテストで確認されている。
- console の i18n に変更が入っていない。
- `npm run tsc`、`npm run test`、`npm run test:product` の実行結果が報告されている。未実行なら未実行と明記されている。

## 共通条件

- 対象リポジトリ: Pintocuru/OmikujiBotV3-Product（Product）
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
