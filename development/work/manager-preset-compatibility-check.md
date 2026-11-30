# Manager のプリセット読み込み前に未対応機能を検出する

## 背景・問題

Manager のプリセット一覧では、現在主に `meta.dataVersion` を使って読み込み可否を表示している。

そのため、JSON が現在のアプリより新しい dataVersion ではなくても、導入環境に存在しない UI・ゲームスクリプト・レイアウトを参照している場合、一覧上は読み込み可能に見える。

実際の読み込みでは `useDataIO.ts` の `loadData()` が `validateAgainstBuild()` を実行し、未対応の機能があれば読み込みを拒否する。結果として、Manager では読み込めそうに見えるのに、実際には読み込めないという表示上の不整合がある。

## 現状の実装

- `src/manager/components/ManagerFileItem.vue`
  - `meta.dataVersion` の状態で読み込みボタンを制御している。
  - UI / gameScript / layout の対応状況は確認していない。
- `server/core/services/fileSystemService.ts`
  - 一覧取得時に JSON ファイルを `JSON.parse` し、`meta` を `MetaDataSchema` で検証して返す。
  - JSON 全体はパースしているが、一覧レスポンスに含めるのは meta のみ。データ本体の互換性検証はしていない。
- `src/types/core/MetaDataSchema.ts`
  - 現在の meta 項目に UI / gameScript / layout の要求情報はない。
  - Zod の object schema に項目を追加しない限り、未知の meta 項目は検証後の値に残らない。
- `src/common/buildValidation/validateAgainstBuild.ts`
  - 現在のビルドに登録されていない UI / layout / gameScript を検出する処理が既にある。
  - UI は `ui.settings` の有効な項目と、シナリオ内の message step が参照する uiKey を確認する。
  - layout は `data.ui.layout` を確認する。
  - gameScript は assets 内の gameScript step が参照する scriptKey を確認する。
- `src/editor/stores/composables/useDataIO.ts`
  - 実際の読み込み時に `validateAgainstBuild()` を呼び、未対応項目があれば読み込みを拒否する。
- `tools/presetMeta/syncPresetMeta.ts` / `tools/viteBuild/processors/json/UpdateJsonMetadata.ts`
  - パッケージ定義に基づいてプリセット JSON の meta を同期する仕組みがある。
  - 現状の `applyMetadata()` はパッケージ情報や dataVersion などを反映するが、JSON が参照する UI / gameScript / layout の情報は生成していない。
- `server/core/handlers/configHandler.ts`
  - Manager から保存する JSON は受け取った内容のまま保存する。要求機能の情報を再計算する処理はない。

## 妥当性

Manager の一覧表示と実際の読み込み可否を一致させる改善は妥当。

特定の UI / gameScript / layout がない環境で読み込めないこと自体は、既存の `validateAgainstBuild()` が正しく拒否している。一方、Manager がそのことを事前に示さないため、利用者には読み込み可能と誤認される余地がある。

UI だけでなく、少なくとも次の 3 種類を同時に対象にする必要がある。

- `ui`
- `gameScripts`
- `layouts`

一部だけを判定すると、別の未対応機能によって同じ問題が残る。

## 検討する方向性

meta に、プリセットが実際に使用している機能の一覧を保持する案を検討する。

例:

```json
{
  "meta": {
    "requirements": {
      "ui": ["characterStage", "commentBubble"],
      "gameScripts": ["wordAlchemy"],
      "layouts": ["commentBubble"]
    }
  }
}
```

これは「ビルドが実装している全機能」ではなく、「このプリセットが必要とする機能」を表す情報とする。

Manager は一覧 API から受け取った requirements と、現在のビルドに登録されている UI / gameScript / layout を照合し、未対応項目がある場合は読み込み不可または警告として表示する。実際の読み込み時の `validateAgainstBuild()` は安全対策として残す。

## 実装前に調査・決定すること

- requirements を手動記述せず、JSON 本体から自動生成できるか。
  - UI settings と message step の uiKey
  - gameScript step の scriptKey
  - ui.layout
- 既存の `validateAgainstBuild()` と、requirements 抽出処理を共通化できるか。
- パッケージプリセットは `syncPresetMeta` で requirements を生成・更新できるか。
- Manager から保存・上書きされる JSON について、編集後の requirements をどの時点で更新するか。
  - 現状の保存処理は JSON をそのまま保存するため、meta に一度記録した requirements は、データ編集後に古くなる可能性がある。
- requirements を持たない既存 JSON / 古いプリセットをどう表示するか。
  - requirements がないことを「依存機能なし」と解釈してはならない。
  - 少なくとも「互換性を判定できない」状態と、対応済み状態を区別する必要がある。
- requirements と JSON 本体の不一致・改ざんに備え、読み込み時の `validateAgainstBuild()` を維持する。

## 対象範囲

- Manager のプリセット一覧表示と読み込み可否表示
- meta schema と requirements 情報の生成・更新方法
- 既存のビルド互換性検証との整合

## 対象外

- 未対応 UI / gameScript / layout を自動インストールする機能
- 画像・音声などの素材不足を検出する機能
- JSON マージ機能
- この文書作成時点でのソースコード変更

## 状態

調査・設計検討。実装方針は未決定。
