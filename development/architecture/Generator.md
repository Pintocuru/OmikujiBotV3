# Generator

## 役割

配信中に動作する BOT 本体です。設定データを読み込み、コメントやタイマーなどのイベントを処理し、トリガー条件に応じて抽選やステップを実行して、配信画面に表示するメッセージを生成します。

Generator の起動と実行基盤は本家が担当します。どの UI・レイアウト・ゲームスクリプトを利用するかは、パッケージの Manifest で決まります。

## 起動

- アプリ本体: `src/generator/App.vue`
- 共通起動処理: `src/register/start/startGenerator.ts`
- Manifest による登録: `src/register/manifest/registerManifest.ts`
- OneSDK を利用する共通 Entry: `src/common/EntryCore/core.ts`
- 初期化: `src/generator/composables/useAppInitializer.ts`

パッケージの `main.ts` は `startGenerator(manifest, App)` を呼び出します。起動時に Manifest の内容を登録し、OneSDK の準備完了後に Generator をマウントします。登録や OneSDK の接続に失敗した場合は、画面にエラーを表示します。

## データの読み込み

`omikujiData.js` を基にし、サーバー(プラグイン)から取得できた場合はそのデータを使います。開発版と `file://` では、サーバーと同期しません。

データは起動時に読み込みます。設定の変更を反映するには、画面を再読み込みします。

## イベント処理

主な実装:

- `src/generator/scripts/EventProcess/`: イベントの処理とクールダウン
- `src/generator/scripts/trigger/`: トリガー条件の判定
- `src/engine/`: おみくじ抽選、ステップ実行、プレースホルダーなどの共通処理基盤

| イベント     | きっかけ                       |
| ------------ | ------------------------------ |
| コメント     | 受信したコメント               |
| タイマー     | 起動時、一定間隔、ランダム間隔 |
| 配信数値     | 配信の数値の変化               |
| リアクション | リアクションの集計             |
| パッド       | ポン出し操作(サーバーが必要)   |

コメントイベントでは、有効なルールを順に確認し、トリガー条件を満たすとおみくじを抽選します。ルールが処理を完了すると、以降のルールは評価しません。control アイテムは、次のルールへ進むか、そこで止めるかを指定できます。

## UI・レイアウトの表示

`src/generator/App.vue` は設定データと Registry を照合し、有効な UI またはレイアウトを読み込んで表示します。

- UI 単位の表示では、UI Registry から loader を取得します。
- レイアウトが指定されている場合は、レイアウトを優先します。
- ビルドに登録されていない UI・レイアウト・ゲームスクリプトが設定データに含まれる場合は、データ不一致として通知します。

接続状態と、クールダウンやエラーの通知は、UI の設定とは別に表示します。

## サーバーとの連携

サーバーがある場合は、Console で操作した得点やチームなどを定期的に取り込みます。サーバーがなくても、コメントの処理と画面表示は利用できます。

関連: [UI](./UI.md)、[Games](./Games.md)、[Registration](./Registration.md)
