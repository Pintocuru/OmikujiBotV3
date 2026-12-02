# Generator

## 役割

配信中に動作する BOT 本体です。設定データを読み込み、コメントやタイマーなどのイベントを処理し、トリガー条件に応じて抽選やステップを実行して配信画面に表示するメッセージを生成します。

Generator の起動と実行基盤は本家が担当します。どの UI・レイアウト・ゲームスクリプトを利用するかは、パッケージの Manifest で決まります。

## 起動

- アプリ本体: `src/generator/App.vue`
- 共通起動処理: `src/register/start/startGenerator.ts`
- Manifest による登録: `src/register/manifest/registerManifest.ts`
- OneSDK を利用する共通 Entry: `src/common/EntryCore/core.ts`
- 初期化: `src/generator/composables/useAppInitializer.ts`

パッケージの `main.ts` は `startGenerator(manifest, App)` を呼び出します。起動時に Manifest の内容を登録し、OneSDK の準備完了後に Generator をマウントします。

## イベント処理

主な実装:

- `src/generator/scripts/EventProcess/`: コメント、タイマー、サービス、リアクション、パッドなどのイベント処理
- `src/generator/scripts/trigger/TriggerChecker.ts`: 複合トリガー条件の判定
- `src/engine/`: おみくじ抽選、ステップ実行、プレースホルダーなどの共通処理基盤

コメントイベントでは、有効なルールを確認し、トリガー条件を満たした場合におみくじアイテムを抽選します。対象のステップを実行し、BOT メッセージなどの結果を生成します。

## UI・レイアウトの表示

`src/generator/App.vue` は設定データと Registry を照合し、有効な UI またはレイアウトを読み込んで表示します。

- UI 単位の表示では、UI Registry から loader を取得します。
- レイアウトが指定されている場合は、レイアウトを優先します。
- ビルドに登録されていない UI・レイアウト・ゲームスクリプトが設定データに含まれる場合は、データ不一致として通知します。

実際に利用できる UI・レイアウト・ゲームスクリプトは、パッケージの Manifest と Product 側の登録定義によって異なります。

関連: [UI](./UI.md)、[Games](./Games.md)、[Registration](./Registration.md)
