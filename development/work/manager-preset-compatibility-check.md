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

## 決定した方針

meta には何も足さない。プリセットが使っている機能(requirements)は保存せず、**一覧取得時にサーバーが JSON 本体から毎回導出**して、meta とは別のフィールドで返す。

- 抽出は `src/common/buildValidation/collectRequirements.ts`(純粋関数)。`validateAgainstBuild()` も同じ抽出を使うので、一覧の判定と読み込み時の判定がずれない。
- サーバーは `fileSystemService` の一覧で、`meta` を読むために既に行っている `JSON.parse` の結果から抽出する(追加の I/O なし)。`FileItem.requirements` として返す。
- Manager は `requirements` を `findUnsupported()` でビルドの登録内容と照合し、未対応があれば「このビルド未対応」バッジを出して**読み込みボタンを無効化**する。
- 保存経路(`configHandler`、エディターの保存)、`syncPresetMeta`、既存 JSON は変更しない。導出なので編集後に古くならない。

### 判定できない場合

- `requirements` が無い(undefined)ことは「判定できない」であり、「依存なし」(空の配列)とは別。判定できないファイルは従来どおり読み込みボタンを押せる。
- 判定するのは dataVersion が 3.0000001007 以上、現行以下のファイルだけ。それより前は読み込み時の変換(V2→V3、steps の Record 化、scriptId→scriptKey)で形が変わり、生 JSON のままでは正しく拾えない(旧形式は既存の Ver2 / 未更新バッジで扱う)。
- `ui.layout` が無い JSON は、読み込み時に UiSchema の既定値になる。抽出も同じスキーマで解決するので、既定値の扱いが変わっても追従する。
- 読み込み時の `validateAgainstBuild()` は、最終的な安全対策として残す。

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

方針決定。上記の方針で実装済み(patch で提出)。
