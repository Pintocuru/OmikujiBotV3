# Editor

## 役割

Generator が使用する設定データを GUI で作成・編集するアプリケーションです。おみくじ、イベント、トリガー、キャラクター、UI などの設定を編集します。

Editor の共通画面・Store・編集基盤は本家が担当します。商品固有 UI の編集画面や追加機能は、それぞれの Product 定義から登録します。

## 起動と画面構成

- 開発用エントリーポイント: `src/main.ts`
- アプリのルート: `src/editor/App.vue`
- 編集画面: `src/editor/EditorApp.vue`
- データの中心 Store: `src/editor/stores/useOmikujiStore.ts`
- 共通起動処理: `src/register/start/startEditor.ts`

パッケージの `editor.ts` は `startEditor(manifest, editors, App)` を呼び出します。Manifest が利用する UI と、引数で渡す Editor 定義が一致しているかを起動時に検査します。

## データ管理

`useOmikujiStore` が設定データの状態を保持します。データ入出力、マージ、イベント・アセットの CRUD、プロパティ操作、並び替え、設定操作などを Store と composable に分けて管理します。

データ形式の検証と既定値補完は `src/types/` の Zod スキーマを基盤とします。

設定データの保存・読み込みは、サーバー接続が利用できる場合は Manager の API サービスを使用します。接続できない場合のローカルデータ読み込みなど、編集画面自体の基本動作は Editor 側が担当します。

## UI 編集機能の登録

UI の編集画面・プレビュー・スロット編集画面は、UI の定義に含まれる Editor 情報から登録します。

- 配信画面側の UI Runtime と Editor 定義は分離して登録できます。
- `startEditor` は Manifest が使用する UI と Editor 定義の過不足を検査します。
- Product 固有 UI の Editor 定義は Product 側で管理し、Product の Editor エントリーポイントから渡します。

登録の詳細は [Registration](./Registration.md)、UI の共通仕様は [UI](./UI.md) を参照してください。
