# Editor

## 役割

Generator が使用する設定データを GUI で作成・編集するアプリケーションです。おみくじ、イベント、トリガー、キャラクター、UI などの設定を編集します。

## 起動と画面構成

- 開発用エントリーポイント: `src/main.ts`
- アプリのルート: `src/editor/App.vue`(エディターとジェネレーター表示の切り替え)
- 編集画面: `src/editor/EditorApp.vue`
- データの中心 Store: `src/editor/stores/useOmikujiStore.ts`
- 共通起動処理: `src/register/start/startEditor.ts`

パッケージの `editor.ts` は `startEditor(manifest, App)` を呼び出します。Editor 定義は Manifest のレイアウトが使う UI から導出します。添付が未登録の UI がある場合は、起動エラーを画面に表示します。

## 機能の意図

設定データの役割と、利用者への説明方針は [src/editor/SPEC.md](../../src/editor/SPEC.md) を参照してください。

## データ管理

`useOmikujiStore` が設定データの状態を保持します。データ入出力、マージ、イベント・アセットの CRUD、プロパティ操作、並び替え、設定操作などを composable に分けて管理します。

データ形式の検証と既定値補完は `src/types/` の Zod スキーマを基盤とします。読み込み時には `src/common/migrations/` でデータを移行し、ビルドで対応できないデータは拒否します。

### 読み込み

起動時にサーバーへ接続できる場合は、Manager の API サービスから読み込みます。接続できない場合や、取得できなかった場合は `omikujiData.js` を読み込み、それもなければ初期データで開始します。

開発版でサーバーに接続している場合は、自動で読み込みません。

### 保存

サーバーに接続できる場合は、Manager を通して保存します。接続できない場合は「設定を出力(js)」だけを利用できます。

## UI 編集機能の登録

編集画面・プレビュー・スロット編集画面は、`src/register/editor/uiEditorAttachments.ts` の添付表(UI kind → Editor 定義)から登録します。

配信画面側からは添付表を import しません。配布する OBS 画面に Editor のコードが混入するためです。

登録の詳細は [Registration](./Registration.md)、UI の共通仕様は [UI](./UI.md) を参照してください。
