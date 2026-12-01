# Console i18n 対応計画

## 目的

Console を日本語・英語に対応させ、メイン画面から言語を切り替えられるようにする。
本体の Console に加え、Product から登録される Console 画面も画面内の文言を含めて翻訳対象とする。

今回は Console のみを対象とし、Games の i18n 対応は別作業とする。

## 対象リポジトリ

- `Pintocuru/OmikujiBotV3`：Console 共通機能、i18n 基盤、標準 Console 画面
- `Pintocuru/OmikujiBotV3-Product`：Product の Console 画面と翻訳登録
- `Pintocuru/OmikujiBotV3-Docs`：今回は変更しない。既存仕様の参照対象

## 現状確認

### 本体

- Editor は `src/i18n/editorI18n.ts` で独立した vue-i18n インスタンスを生成している。
- Console の翻訳入口 `src/i18n/console/index.ts` は未実装。
- Console は `src/console/main.ts` で `createBaseApp(App).mount('#App')` を実行しており、i18n は登録していない。
- `src/console/App.vue` にダイアログ文言、画面未登録時の文言、画面読み込み失敗時の文言が日本語で直接記述されている。
- `src/console/shell/ConsoleHeader.vue` にタイトル、カテゴリ・画面ラベル、テーマ切り替え説明などが直接記述されている。
- `src/console/maps/ConsoleViewMap.ts` のカテゴリ表示名も日本語で直接記述されている。
- Console のテーマは `useConsoleTheme` が localStorage に保存している。別ウィンドウでも同じテーマを初期適用する構造がある。
- `src/common/Dialog/dialogState.ts` の `configureDialogLabels` は関数を受け取れるため、表示時点の言語に追従させられる。

### Product

- `src/register/registerPrivate.ts` が Product の Console 画面定義を本体へ登録している。
- 現在の Product Console 画面は次の5画面。
  - `bingoConsole`：ビンゴ
  - `amidakuji`：あみだくじ
  - `userRace`：ユーザーレース
  - `oshikuraChain`：おしくらチェイン
  - `wordAlchemy`：言葉の錬金術
- 画面定義の `meta.label` は日本語の固定文字列。
- Product の既存翻訳は `privateMessages` としてまとめられ、現在は Editor i18n の `addMessages` に登録されている。

## 設計方針

### 1. Console 専用 i18n

- Editor とは独立した Console 専用 vue-i18n インスタンスを用意する。
- 対応言語は `ja` と `en`。
- 初期言語・fallback は `ja`。
- Editor の i18n インスタンスや Editor の言語設定とは共有しない。
- Console のエントリーポイントで i18n を登録し、Console 配下のコンポーネント・setup 内 composable では Editor と同じ `const { t } = useI18n()` を利用する。
- 独自の `useConsoleT()` ラッパーは作らない。setup 外から翻訳が必要な場合のみ、Console 専用 i18n インスタンスの global composer を直接利用する。
- `createBaseApp` は Editor 以外のアプリも使う共通処理のため、そこに Console 専用 i18n を組み込まない。

### 2. 翻訳メッセージの統合と Product 拡張

- 本体側に Console 翻訳の入口と Console 専用 i18n インスタンスを設ける。
- Editor i18n の既存実装を参考に、翻訳モジュールを locale ごとに統合する。
- 同じ最上位キーを持つ翻訳モジュールを壊さないよう、深いマージを行う。
- Product 側からも Console 翻訳を追加登録できる API を用意する。
- Product の翻訳登録は Editor 用 `addMessages` と分離する。
- Product の既存 `privateMessages` の構造・用途を変えない。

### 3. 言語設定の保存と同期

- 保存先は localStorage。
- 保存キーは `omikuji-console-locale`。
- 初期値は `ja`。
- 対応外・不正な保存値は `ja` にフォールバックする。
- 言語変更は即時反映し、選択値を保存する。
- メイン Console の言語選択を正とする。
- 別ウィンドウは同じ保存値を初期読み込みし、すでに開いている場合は `storage` イベントで変更を反映する。
- 別ウィンドウにはヘッダーがないため、言語選択 UI は追加しない。
- localStorage が利用できない場合も、現在のウィンドウ内での切り替えは可能な範囲で維持し、保存失敗で画面を停止させない。

### 4. 言語選択 UI

- `src/console/shell/ConsoleHeader.vue` の右側に配置する。
- サーバー接続状態・テーマ切り替えの既存 UI を維持し、テーマ切り替えの隣に言語選択を追加する。
- 選択肢は「日本語」「English」。
- 現在の選択言語が分かるコンパクトなセレクターとする。
- 別ウィンドウのレイアウトや既存のヘッダー構成を変更しない。

### 5. ConsoleView のラベル翻訳

- `ConsoleViewMeta` の登録・参照方式を確認したうえで、画面定義に翻訳キーを持たせる方式を基本とする。
- 既存の画面キー（例：`wordAlchemy`）を翻訳キーの名前空間に利用する。
- 画面登録順、loader、category、launch、windowSize などの既存動作は変更しない。
- 本体のカテゴリ名も翻訳キーで管理する。
- 翻訳キーが未登録の場合に表示が空欄にならないよう、既存ラベル等をfallbackとして利用できる設計にする。

### 6. Dialog・通知

- `configureDialogLabels` には固定文字列ではなく、現在の locale から文言を取得する関数を渡す。
- 言語変更後に開くダイアログでは新しい言語が使われることを確認する。
- Console の Toast / 通知メッセージは、今回の対象画面内で発生する文言を翻訳する。
- `src/common` 全体の i18n 化は行わない。必要な文言は Console 側から渡す。

## 翻訳対象

### 本体 Console

- Console タイトル
- カテゴリ名
- 画面ラベル
- サーバー接続状態
- テーマ切り替えの aria-label / tooltip
- 言語選択 UI
- 画面未登録時のメッセージ
- 画面読み込み失敗時のメッセージ
- Dialog の共通ボタン・既定文言
- 本体が所有する Console 画面の文言

### Product Console（5画面すべて）

- ビンゴ
- あみだくじ
- ユーザーレース
- おしくらチェイン
- 言葉の錬金術

画面タイトルだけでなく、各画面内の見出し、説明、ボタン、入力ラベル、状態表示、確認文、通知など、ユーザーに見える文言を日本語・英語の両方で用意する。

## 実装手順

### Phase 1：本体 i18n 基盤

1. Console 翻訳メッセージの構成を作成する。
2. Console 専用 vue-i18n インスタンスを作成する。
3. 本体翻訳の統合と、Product から追加登録する API を実装する。
4. Console のエントリーポイントで i18n を登録する。

### Phase 2：言語設定・切り替え UI

1. Console locale の状態管理 composable を作成する。
2. localStorage の読み込み・保存・不正値処理を実装する。
3. storage イベントによる別ウィンドウ同期を実装する。
4. ConsoleHeader に言語選択 UI を追加する。

### Phase 3：本体 Console 翻訳

1. ConsoleHeader の文言を翻訳する。
2. カテゴリ・画面ラベルを翻訳キーで表示する。
3. App.vue の空表示・読み込み失敗表示を翻訳する。
4. Dialog の既定文言を locale に追従させる。
5. 本体所有画面の文言を翻訳する。

### Phase 4：Product 拡張

1. Product Console 用翻訳モジュールを作成する。
2. Product の Console 翻訳を登録入口から追加する。
3. 5画面の定義ラベルを翻訳対応する。
4. 5画面すべての画面内文言を日本語・英語に対応させる。
5. 別ウィンドウで開く画面も locale の初期値・変更同期を確認する。

### Phase 5：検証

1. 本体のみの Console で日本語・英語を確認する。
2. Product を含む開発版 Console で日本語・英語を確認する。
3. 言語切り替えが即時反映されることを確認する。
4. 再読み込み後に言語が復元されることを確認する。
5. 別ウィンドウを開いた状態で言語を変更し、表示が追従することを確認する。
6. 不正な localStorage 値でも日本語で起動することを確認する。
7. 配布ビルドで Product 翻訳が欠落しないことを確認する。
8. 既存の Editor i18n に影響がないことを確認する。
9. 変更した範囲の型チェック・関連テスト・ビルドを実行する。

## 実装状況（2026-12-01）

### 実装済み・ブランチへプッシュ済み

- 本体 Console 専用 i18n 基盤（ja / en）
- ConsoleHeader の言語選択 UI、localStorage 保存、別ウィンドウ同期
- 本体 Console の共通表示・標準画面ラベル・Dialog・通知
- Product Console 翻訳の追加登録 API
- Product 5画面の画面内文言
  - ビンゴ
  - あみだくじ
  - ユーザーレース
  - おしくらチェイン
  - 言葉の錬金術
- Product の別ウィンドウ画面で、現在の Console locale に追従する翻訳表示
- 本体・Product の setup 内翻訳取得を `useI18n()` に統一（独自 `useConsoleT()` を削除）
- Product のビンゴ画面に残っていた `useConsoleT()` を `useI18n()` に修正
- 本体ブランチの `products` サブモジュール参照を Product の `work/console-i18n` HEAD に同期

### 未検証

- 型チェック
- 関連テスト
- 本体・Product のビルド
- 開発版・配布版での実画面確認
- 言語変更・再読み込み・別ウィンドウ同期の実機確認

上記の検証が完了するまでは、実装完了・マージ可能とは扱わない。

## 完了条件

- [ ] Console で日本語・英語を切り替えられる。
- [ ] 選択言語が localStorage に保存され、次回起動時に復元される。
- [ ] 不正な保存値は日本語にフォールバックする。
- [ ] 別ウィンドウにも言語設定が反映される。
- [ ] 本体 Console のユーザー向け文言が翻訳されている。
- [ ] Product の5画面すべてで、画面内を含むユーザー向け文言が翻訳されている。
- [ ] Product から Console 翻訳を追加登録できる。
- [ ] Editor の i18n と既存動作に影響しない。
- [ ] 本体のみ・Product 組み込み・配布ビルドで正常に動作する。

## 今回の対象外

- Games の i18n 対応
- Editor の i18n 改修
- `src/i18n/common/` の利用・再導入
- `src/common/` 全体の i18n 化
- Console のデザイン刷新
- Console 以外の Product UI / Game Script の翻訳

## 既存の i18n 整理方針

- `src/i18n/common/` は、現時点で i18n を利用する場所がないため使用しない。必要になるまで追加しない。
- `src/i18n/games/` は今回の対象外とし、Games の i18n 対応時に別途扱う。
- 未使用の `src/i18n/uiMessageRegistry.ts` と `src/i18n/common/index.ts` を削除した既存整理は維持する。
