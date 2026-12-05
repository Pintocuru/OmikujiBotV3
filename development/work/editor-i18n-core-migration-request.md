# 実装依頼書：本体 editor i18n の日本語のみ化と言語別フォルダ移行（分割2）

担当: Claude

## 依頼の概要

本体の editor・manager・ui の文言を、1ファイルに `{ ja: {...}, en: {...} }` と日英を並べる形から、日本語のみを `ja/` フォルダへ置く形へ移行する。既存の英語文言はすべて削除し、`en/` フォルダは作らない。

背景は、日本語の文章量を減らしたため既存の英語が現在の日本語と合っていない可能性があることと、今後韓国語・中文2種・タイ語の追加が視野にあること。言語追加の前に配置を言語別へ移し、英語は後で現在の日本語を正として入れ直せる状態にする。

## 対象と進め方

- 前提: 分割1（JsonMerge の非 i18n 化）が同じ作業ブランチへプッシュ済みであること。console-i18n 反映後の main がベースであること。
- Product はこの分割では変更しない。`addMessages` の入力形式が変わるため、Product は分割4まで一時的に追随していない状態になる。

## 対象範囲

- `src/i18n/editor/` 配下の文言ファイル
- `src/i18n/manager/index.ts` の文言
- `src/i18n/ui/` 配下の文言ファイル
- `src/i18n/editorI18n.ts` の組み立てと `addMessages`
- 共有のマージ処理（新規ファイル）
- `src/types/OmikujiData/common/SettingsSchema.ts` の対応ロケールと言語表示名
- `src/editor/apps/appInfo/settings/EditorSettingsEditor.vue` の言語表示名の参照
- 英語表示を前提にした editor 系テストの追随（`src/common/buildValidation/validateAgainstBuild.test.ts` を含む）
- 上記に伴う index、import、直接参照するテスト

確認時点の規模は、文言ファイル51件・約5,160行。JsonMerge の文言ファイルは分割1で削除済みのはずである。

## 対象外

- console の i18n。`src/i18n/console/`、`src/i18n/consoleI18n.ts` は読むだけとし、変更しない。共有化のために console 側を書き換えない。
- Product の変更。
- 韓国語・中文・タイ語の翻訳追加、新しい対応ロケールの追加。
- 日本語キーの改名、名前空間の整理、日本語文言の修正。
- 英語文言の保存用ファイルへの退避、再翻訳、未訳補完。
- API エラーメッセージの i18n 化。
- `src/i18n/games/index.ts`。文言がないため変更しない。
- `src/editor/EditorApp.vue` の変更。

## 必読資料

- `src/i18n/editorI18n.ts`
- `src/i18n/editor/index.ts`（editor・manager・ui を1つにまとめている入口）
- `src/i18n/manager/index.ts`
- `src/i18n/ui/index.ts`
- `src/i18n/editor/OmikujiDataMaps.ts`
- `src/i18n/editor/category/NavigationSidebarMessagesMap.ts`
- `src/i18n/editor/category/CategorySectionMessagesMap.ts`（英語だけのキーの実例がある）
- `src/i18n/editor/maps/ScenarioMapMessages.test.ts`
- `src/common/buildValidation/validateAgainstBuild.test.ts`
- `src/types/OmikujiData/common/SettingsSchema.ts`（`locales` と `localeLabels` の定義がある）
- `src/editor/apps/appInfo/settings/EditorSettingsEditor.vue`
- `src/editor/EditorApp.vue`（設定の locale を i18n へ反映する watch。変更はしない）
- `src/i18n/consoleI18n.ts`、`src/i18n/console/index.ts`（console-i18n 反映後の組み立て方の確認用。console は変更しない）

## 決まっている形

### 配置

既存のルートとカテゴリは維持し、その下に `ja/` だけを置く。`en/` は作らない。

```text
src/i18n/editor/
  index.ts
  ja/
    OmikujiDataMaps.ts
    apps/
      index.ts
      AppInfoEditor.ts
      ...
    assets/
    category/
    content/
    events/
    helpers/
    maps/
    preview/
    shell/

src/i18n/manager/
  index.ts
  ja.ts

src/i18n/ui/
  index.ts
  ja/
    index.ts
    EditorUiMessages.ts
    ...
```

将来、韓国語などを追加するときは、`ja/` と並ぶ形で言語フォルダを追加する。今回、空の言語フォルダや将来用の英語ファイルは作らない。

### 文言ファイル

- ファイル名と export 名は原則維持する。
- `ja` の言語ラッパーを外し、`en` の内容は捨てる。
- `as const` が付いているファイルは、日本語ファイルでも維持する。
- 日本語文言中のプレースホルダ、改行、エスケープ、コメントは保持する。ファイル冒頭のパス表記コメントがある場合は新しいパスに合わせる。
- 日本語キーの順序は原則維持する。
- 英語だけに存在するキーがあっても、日本語側へ移さない。末端キーで数え、件数と代表例だけを報告する。
- `ja/` 配下の文言ファイルは、文言オブジェクト以外を export しない。定数、ヘルパー、型の値は置かない（マージ処理が、export されたオブジェクトをすべて文言として扱うため）。

### 共有のマージ処理

ラッパーを外すと、各ファイルは素のメッセージオブジェクトを export するだけになる。現行の「ja キーを持つ export だけを文言として扱う」判別がなくなるため、束ねる処理を共有化する。

- 新規ファイル（名前の目安: `src/i18n/mergeLocaleMessages.ts`）を作り、`editorI18n.ts` の `deepMerge` と型 `LocaleMessages` をここへ移す。`editorI18n.ts` からは循環 import にならないようにする。
- 次の2つを export する。
  - `mergeMessages(...sources)`: 素のメッセージオブジェクトを深くマージして新しいオブジェクトを返す。入力オブジェクトは書き換えない。`undefined` の source は無視してよい。重複キーの警告（`NODE_ENV` が production 以外）は現行どおり維持する。
  - `mergeMessageModules(modules)`: `import * as x` で得たモジュールの export のうち、プレーンなオブジェクトだけを `mergeMessages` で束ねて返す。
- console 側のマージ処理は読んで形の参考にしてよいが、console のファイルは変更しない。

### 登録方式と対応ロケール

- 型の目安:

```ts
export type LocaleMessages = Partial<Record<LocaleType, Record<string, unknown>>>
```

- 本体の各ルートは `{ ja: {...} }` の形で export する。`ja/` 側の index は `export *` だけにし、ルートの index が束ねる。
  - `src/i18n/manager/index.ts`: `managerMessages`（日本語文言は `manager/ja.ts` の `managerJaMessages` など、意味が分かる名前で export する）
  - `src/i18n/ui/index.ts`: `uiMessages`
  - `src/i18n/editor/index.ts`: `editorMessages`。editor 系の `ja/` 配下に、`uiMessages.ja` と `managerMessages.ja` を加えて1つの `{ ja: {...} }` にする。束ねる順序は現行の `messageModules` と同じく、カテゴリ群の後に `ui`、`manager` の順とする。

```ts
// src/i18n/editor/index.ts の目安
import * as maps from './ja/OmikujiDataMaps'
import * as apps from './ja/apps'
// ...他のカテゴリも同様に import
import { managerMessages } from '../manager'
import { uiMessages } from '../ui'
import { mergeMessageModules, mergeMessages, type LocaleMessages } from '../mergeLocaleMessages'

export const editorMessages: LocaleMessages = {
  ja: mergeMessages(
    mergeMessageModules([maps, apps, assets, category, content, events, helpers, preview, shell]),
    uiMessages.ja,
    managerMessages.ja
  ),
}
```

- `editorI18n.ts` は、初期メッセージを `[editorMessages]` から組み立てる。`addMessages` は `LocaleMessages` の配列を受け取る。ただし今回登録するのは `ja` のみとする。

```ts
export const addMessages = (messageSets: readonly LocaleMessages[]): void => { ... }
```

- `editorI18n.ts` の `LOCALES` は `ja` のみとし、値は `SettingsSchema.ts` の `locales` から導く。
- 同じ最上位キーを持つファイル同士でキーが消えないよう、既存の深いマージと重複警告の考え方は維持する。
- 旧形式（各 export が `{ ja, en }` を持つ形）を読み取る互換処理は残さない。
- `SettingsSchema.ts` の `locales` に、ロケール値と言語表示名をまとめる。現時点では `[{ value: 'ja', label: '日本語' }] as const` とする。`LocaleType` と設定スキーマの許容値は `locales` から導出する。許容値の tuple は `locales` から導出し、`localeValues` のような別定数を置かない。表示名は各言語の自称で表記し、i18n 文言には入れない。
- 既存の `localeLabels` は `SettingsSchema.ts` にある。これを削除する。
- `EditorSettingsEditor.vue` は、`localeLabels` の import と `localeLabels[locale]` の参照をやめ、`locales` の `value` と `label` で選択肢を表示する。選択肢は日本語だけにする。`@/types/OmikujiData` の index からの再 export も確認する。
- 既存設定に `locale: 'en'` が保存されていても、スキーマの `.catch('ja')` で日本語へ戻ることを確認する。`EditorApp.vue` の watch は変更しない。保存し直すと `ja` になる動作は今回の仕様として受け入れる。
- 色テーマ名など、もともと翻訳対象外で英語固定にしている文字列は、この作業の削除対象ではない。

### 例外ファイル

- 本体 `src/i18n/editor/OmikujiDataMaps.ts`
  - `ja/OmikujiDataMaps.ts` は `ja/maps/` の文言だけを集約する。現行のスプレッドによる集約方式は変えず、参照側の `.ja` は外す。
- 本体 `src/i18n/editor/category/NavigationSidebarMessagesMap.ts`
  - `ja/category/` へ移し、日本語側の部品だけを集約する。参照側の `.ja` は外す。
- 本体 `src/i18n/manager/index.ts`
  - 日本語文言は `manager/ja.ts` へ分け、`manager/index.ts` は登録用 export だけにする。英語文言は削除する。
- 本体 `src/i18n/editor/maps/ScenarioMapMessages.test.ts`
  - 文言ファイルと一緒に `ja/maps/` へ移す。`scenarioMapMessages[locale]` のような旧形式参照を、日本語 import に合わせて更新する。`it.each(['ja', 'en'])` は日本語の1ケースにする。テストの意図は変えない。
- 本体 `src/common/buildValidation/validateAgainstBuild.test.ts`
  - `en` の期待値のケースを削除し、`ja` のケースだけを残す。
- そのほかの英語表示を前提にしたテスト
  - 英語の期待値を削除し、日本語表示の確認だけを残す。テスト自体の意図が英語表示の確認だけだった場合は、そのケースを削除する。

## 作業手順

### 0. 着手前の確認

- 分割1が同じ作業ブランチに入っていることを確認する。
- `src/i18n/consoleI18n.ts` と `src/i18n/console/index.ts` を読む。console は変更しない。

### 1. 変換前のスナップショットを作る

- 変換前に、本体の editor 系の日本語メッセージ（editor・manager・ui を含む）を組み立て、キー順を正規化した JSON として保存する。
- 英語メッセージは、英語だけに存在する末端キーの件数と代表例を報告するために数えるだけで、保存用ファイルへ退避しない。
- スナップショットは検証用の一時ファイルとし、リポジトリへコミットしない。

### 2. 変換スクリプトで一括変換する

- 文言ファイルは手作業で移さない。TypeScript の AST または同等の構文解析を使い、`ja` のオブジェクトを正確に切り出す変換スクリプトを作る。`en` のオブジェクトは出力しない。
- スクリプトは対象ファイル一覧を明示し、想定外の形のファイルがあれば変換せずにエラーで止まるようにする。
- 集約ファイル（`OmikujiDataMaps.ts`、`NavigationSidebarMessagesMap.ts`）は、スプレッド参照の `.ja` を外す形へ合わせる。
- 変換スクリプト自体は原則コミットしない。再利用価値があると判断した場合は、置き場所と理由を `AGENTS.md` に記録して依頼者に確認する。
- 変換後に旧配置の文言ファイルと旧カテゴリフォルダを削除する。

### 3. 登録方式を更新する

- 共有のマージ処理を作り、本体の `editorI18n.ts` と各 index を新しい形に合わせる。
- `SettingsSchema.ts` の `locales` に値と表示名をまとめ、`localeLabels` を削除する。`EditorSettingsEditor.vue` の言語選択肢を日本語だけにする。
- 英語表示を前提にした editor 系テストを追随させる。
- `ja/` 配下の各 export がプレーンなオブジェクトであることを確認する小さなテストを、本体に1つ追加する（editor・manager・ui を対象にする）。
- console 用の `addConsoleMessages` は変更しない。

### 4. 変換前後で一致を検証する

- 変換後の日本語メッセージを組み立て、変換前スナップショットと深い一致を取る。
- 日本語キーの追加・削除・改名、日本語文言の変更がないことを確認する。
- 英語だけに存在した末端キーがあれば、件数と代表例を報告する。日本語側へは移さない。
- 対象範囲に `en/` フォルダ、英語文言ファイル、`en` の言語ラッパーが残っていないことを検索で確認する。
- 旧形式の `{ ja: {...}, en: {...} }` を持つ文言ファイルが対象範囲に残っていないことを検索で確認する。

### 5. テストと型チェック

- `npm run tsc`
- `npm run test`
- `npm run test:product` も実行する。ただし Product は分割4まで新しい `addMessages` に追随していないため、Product 未追随が原因の失敗は、その旨を報告する。Product 側をこの分割で直さない。

## やらないこと

- console の i18n 移行と、console ファイルの変更。
- 新しい言語の追加、英語の再翻訳、未訳補完。
- 日本語キーや日本語文言の整理・修正。
- 画面側の `t()` 呼び出しの変更。ただし文言オブジェクトを直接 import しているテストなど、配置変更で壊れる参照の追随は行う。JsonMerge の非 i18n 化は分割1で済んでいる前提とし、この分割では扱わない。
- `EditorApp.vue` の変更。
- 未使用キー候補の調査（分割3で行う）。

## 進め方の注意

- 差分は大きいが、意味のある変更は配置、登録方式、言語設定だけに絞る。整形だけの差分を文言ファイル全体へ広げない。
- 既存の命名規則とファイル名は維持する。`clipboardMessages.ts`、`keyEditorMessages.ts`、`scenarios.ts` のような既存の揺れも、今回は改名しない。

## 受け入れ条件

- 本体の editor・manager・ui の文言が `ja/` フォルダに置かれ、`en/` フォルダがない。
- 対象範囲に、1ファイルで日英を持つ旧形式の文言ファイルや英語文言が残っていない。
- 変換前後の日本語メッセージが深く一致し、日本語キーと日本語文言が変わっていない。
- 共有のマージ処理があり、`ja/` 配下の export がすべてメッセージオブジェクトであることがテストで確認されている。
- editor 系の対応ロケールと設定画面の言語選択肢が日本語のみになっている。既存設定の `locale: 'en'` は日本語へ戻る。
- 言語表示名が `locales` にまとまっており、`localeLabels` が残っていない。
- `addMessages` が新しい言語別形式（`LocaleMessages[]`）を受け取る。
- console の i18n に変更が入っていない。
- `npm run tsc`、`npm run test`、`npm run test:product` の実行結果が報告されている。未実行なら未実行と明記されている。`test:product` の失敗が Product 未追随によるものなら、その旨が明記されている。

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
