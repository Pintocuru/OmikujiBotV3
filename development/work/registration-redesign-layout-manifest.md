# 登録の仕組み再設計仕様書（レイアウト単位の登録）

状態: 草案 / 2026-12-01  
対象: OmikujiBotV3・OmikujiBotV3-Product  
範囲: 設計のみ（コード変更なし）

## 1. 目的

「このパッケージは何を使うか」を一か所に定義することで、レイアウト・UI・設定画面・アイコン・メッセージ仕様・レイアウト対応表などの登録情報を導出し、手動同期をなくす。

登録漏れや不整合がある場合は、黙って表示対象から除外せず、原因と対象を明示する。

## 2. 現状の問題

基準: OmikujiBotV3 main / OmikujiBotV3-Product main（2026-12-01時点の調査）。

1. **登録先が分散している。** UIの登録に `registerLayout` / `registerUi` / `registerUiEditor` / `registerUiLayoutMap` / アイコン / `messageSpec` / レイアウトのi18nラベル、さらにプリセットの `ui.layout` の同期が必要。レイアウトは「1機能 = 1定義」の外にある（`Registration.md`）。
2. **名前の区別が型で十分に表現されていない。** パッケージ名・レイアウトキー・UiKindの混同や大小文字の取り違えを防ぎにくい。
3. **失敗が無言になる場合がある。** エディター未登録のUIなどが表示対象から除外され、原因が見えにくい。
4. **新旧APIが混在している。** `defineUi` / `defineUiRuntime` / `withUiEditor` / `registerUiRuntimes` / `registerUiEditors` / `registerUiDefinitions` / 登録系の旧 `definePackage` と `registerLayout` / `registerUi` / `registerUiEditor` が同居。ビルド側にも `definePackage` が存在する。
5. **検査が一括登録を前提としている。** `checkRegistration` は全体登録後に実行され、配布入口単位の検査が不足している。

### 例: GreedyChocolateのエディター設定画面が出ない

Product側の `packages/common/GreedyChocolate/editor.ts` では、次の不整合がある。

- `registerUiLayoutMap` のキーがパッケージ名 `GreedyChocolate` になっているが、参照側は `ui.layout` の値（プリセット `commentBubble` または登録側の `greedyChocolate`）をキーに参照する。
- エディター登録が `commentBubble` に限られ、レイアウト側で必要な `characterStage` / `kujibikiPanel` が登録されない。
- `greedyChocolate` レイアウトが通常の入口では登録されず、`registerPrivate.ts` にのみ登録されている。

## 3. 方針

### 作り直すもの

- 登録の入口（パッケージ入口、レイアウト対応表、`registerAll` / `registerAllPrivate` の手書き一覧）
- レイアウト登録とレイアウト/UIの対応関係の管理方法

### 残すもの

- UI本体・エディター・UI内コンポーネント、`src/types` のスキーマ、プリセットのデータ形式
- 1 UI = 1 `definition.ts`（`defineUi` / `defineUiRuntime`）
- `defineGameScript` / `defineConsoleView`
- OBS配布物にエディターを含めない分離（仕組みは入口側に集約する）

### 非目標

データ形式変更、マイグレーション、UIの見た目、Manager、ビルド（`@tools/viteBuild`）の変更。

## 4. 用語

| 用語 | 意味 |
| --- | --- |
| UI定義 | 既存の `UiRuntimeDefinition` / `UiDefinition`。UI 1種類ぶん。基本的に変更しない。 |
| レイアウト | `key`（`ui.layout`に入る値）、読み込み関数、利用するUIの配信画面側定義を持つ。 |
| マニフェスト | パッケージが利用するレイアウト・ゲームスクリプト・コンソール画面をまとめる定義。 |
| 入口 | `main.ts`（OBS）・`editor.ts`・`console.ts`・開発用アプリなど、登録と起動を行うファイル。 |

## 5. 新しい構造

### 5.1 レイアウト定義（新規）

レイアウトは一つの定義に次の情報を持つ。

- `key`: レイアウトキー。データの `ui.layout` と一致する値。
- `loader`: レイアウトVueコンポーネントのlazy loader。
- `uis`: そのレイアウトで使用するUIの配信画面側定義（runtime definition）の配列。エディター定義は含まない。

レイアウト/UI対応表は `uis` から導出する。既存の `uiLayoutMap` は廃止する。旧 `registerLayout` 相当の登録は新定義の登録処理に集約する。

### 5.2 マニフェスト（新規）

パッケージ単位で一つのマニフェストを定義する。名称は `defineManifest` とする。

マニフェストは次を持つ。

- `layouts`: 必須。レイアウト定義の配列。
- `games`: 任意。利用するゲームスクリプト定義の配列。
- `consoleViews`: 任意。利用するコンソール画面定義の配列。

複数レイアウトを持つパッケージも、`layouts` に並べる。

例:

- GreedyChocolate: `greedyChocolate` レイアウト（`characterStage` / `commentBubble` / `kujibikiPanel`）とゲーム `gouseiSuika`。
- OmikujiBot: `commentBubble` / `gameRanking` / `kujibikiPanel` レイアウト。

### 5.3 入口関数

入口関数は次の3つとする。

- `mountGenerator(manifest)`: 配信画面側の登録のみ。
- `mountEditor(manifest, editors)`: 配信画面側登録に加え、エディター・アイコン・メッセージ仕様を登録する。`editors` はエディター付き `UiDefinition` の配列。
- `mountConsole(manifest)`: コンソール画面と必要なゲームスクリプトを登録する。

入口ファイルはマニフェスト（およびEditor入口ではエディター定義配列）を渡し、`window.OmikujiBot` の該当mount関数を設定する程度の記述にする。既存の `window.OmikujiBot` 契約は変更しない。

開発用の全登録アプリは、全パッケージのマニフェストを結合し、Editor用定義を集約して `mountEditor` に渡す。

### 5.4 マニフェストから導出する登録情報

登録処理は、マニフェストから次を自動導出・登録する。

- レイアウトloader
- UI loader・アイコン・メッセージ仕様・UI内コンポーネント登録
- レイアウトから利用UIへの対応表（既存の `useVisibleUiKinds` などが参照）
- Editor入口でのエディター登録

複数レイアウトが同じUI定義を利用してよい。同一定義の再利用は一度だけ登録する。同一kindを別オブジェクトで定義した場合はエラーとする。

### 5.5 型とキー

- レイアウトキー型は定義の `key` から導出し、入口やテストで型安全に使用できるようにする。
- データスキーマの `UiLayoutType = z.string()` は変更しない。古いデータや未知キーの読み込みを制限しない。
- 未登録キーのデータは既存の `LayoutEditor.vue` の不一致表示を維持する。

## 6. エラーの扱い

| 場面 | 動作 |
| --- | --- |
| `mountEditor` でレイアウトの `uis` に対応するエディターがない | 起動時例外。レイアウトキーとUI kindを明示（例: `greedyChocolate: kujibikiPanel のエディターが未登録`）。 |
| `editors` にどのレイアウトも利用していないUIが含まれる | 過剰登録として起動時例外。 |
| 同じkindが異なる定義オブジェクトで重複する | 例外。既存の重複検出と同様。 |
| データの `ui.layout` が未登録 | 既存の不一致表示を維持。エディターが黙って空にならないこと。 |
| ジェネレーターで必要なUI登録が欠けている | 無表示にせず、既存のエラー表示用Vueを利用してエラーを表示する。 |

## 7. 検査・テスト

- **マニフェスト単位の登録テスト:** 各パッケージのマニフェストとEditor定義を `mountEditor` 相当の登録検査に通し、登録漏れ・重複がないことを確認する。パッケージ単位で実行可能にする。
- **プリセット整合性テスト:** パッケージのプリセットJSONの `ui.layout` が、そのパッケージのマニフェストで定義されたレイアウトキーに一致することを検査する。GreedyChocolateのような不一致を検出する。
- **OBS配布物のEditor除外検査:** 現行の `uiDefinitionPure.test.ts` 相当の検査を新入口でも維持する。
- 新構造で自動的に保証され、冗長となる `checkRegistration` の検査は削除する。

## 8. 影響範囲

`uiLayoutMap` を参照している箇所は、導出された対応表（例: `getLayoutUis(key)`）を参照する構造に移行する。

- `src/editor/ui/useVisibleUiKinds.ts`
- `src/editor/ui/conditions/LayoutEditor.vue`（登録済みレイアウトキーの取得元も同一の仕組みにする）
- `src/common/UnusedUiSettings.ts`
- `src/common/buildValidation/collectRequirements.ts`
- `src/editor/assets/scenarios/items/useScenarioStepItem.ts`
- `src/register/checkRegistration.ts`

## 9. 移行手順

成果物はpatch単位とし、コミット・プッシュは行わない。各手順を一つずつ適用・確認する。

1. 新API（`defineLayout` / `defineManifest` / 3入口 / 導出対応表）を旧APIと並存させる。既存動作は変更しない。
2. GreedyChocolateを新方式に移し、設定画面に3UIが表示されることを検証する。
3. OmikujiBot本体を移行し、既存の `register.test.ts` を通す。
4. 残りのパッケージ（MaidenOmikuji / LifeHourglass / LiverBingo / BigBangFortune / StrawberryChocolate / GouseiSuika / HondaJanken）を順次移行する。
5. 開発用全登録アプリを全マニフェストの結合に置き換える。
6. 旧APIを削除する。
   - `uiLayoutMap.ts` / `registerLayouts.ts` / 登録系の旧 `definePackage`
   - `registerAll` / `registerAllPrivate` の手書き登録一覧
   - 入口での `registerLayout` / `registerUi` / `registerUiEditor` / `registerUiLayoutMap` の直接呼び出し
   - 不要となった `checkRegistration` 検査
   - `Registration.md` を新方式に更新する

## 10. 完了条件

- GreedyChocolateのEditorで `characterStage` / `commentBubble` / `kujibikiPanel` の設定画面が表示される。
- 各パッケージの `main.ts` / `editor.ts` / `console.ts` はマニフェストを渡す登録とmount設定に限定され、短い入口になる。
- マニフェストからレイアウトまたはEditor定義を欠落させると、起動時にレイアウトとUI kindを明示した例外が出る。
- OBS配布物にEditorコードが含まれない。
- 型チェック・ビルド・登録テストが通る。
- 旧APIが残らない（対象API名の検索結果が0件）。

## 11. 決定事項と未確定事項

1. **名前:** 新マニフェスト関数名は `defineManifest` とする。`definePackage` はビルドAPIと旧登録APIで紛らわしいため使用しない。
2. **GreedyChocolateプリセット:** Productのプリセット `ui.layout` は `greedyChocolate` に修正する。データ修正は仕様作成者が別途行う。登録テストは不整合を検出する。
3. **レイアウト表示名:** 定義には含めず、既存i18n（`mapText.uiLayout.<key>.label / description`）を使用する。テストで必要な文言の存在を検査する。
4. **配置:** `defineLayout` / `defineManifest` と登録入口APIは本体の `src/register/` に置き、Productから利用する。Productが本体の内部登録実装に依存しないimport経路は、実装時に既存の依存構造を確認して決定する。

以上は設計草案であり、コード変更は伴わない。
