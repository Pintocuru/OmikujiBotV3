# Games

## 役割

Generator から呼び出されるゲーム・ツール用スクリプトの共通実行基盤です。おみくじのシナリオステップからスクリプトを実行し、結果をステップ列として返します。

## 本家のスクリプト

`src/register/manifest/coreManifest.ts` の `games` で指定するスクリプトは次のとおりです。

| 分類 | スクリプト        | 用途                               |
| ---- | ----------------- | ---------------------------------- |
| Game | `GouseiSuika`     | 抽選して得点などを返すゲーム       |
| Tool | `CommentBot`      | BOT としてわんコメにコメントを投稿 |
| Tool | `UserTagRegister` | コメントしたユーザーにタグを登録   |

配布パッケージでは、各 Manifest が利用するスクリプトを指定します。

## 構成

- `src/games/scripts/game/`: ゲームスクリプト
- `src/games/scripts/tool/`: ツール系スクリプト
- `src/games/shared/`: 複数スクリプトで共有する処理
- `src/games/types/`: スクリプトの実行契約・メタ情報の型
- `src/games/gameScriptMeta.ts`: スクリプトのメタ情報 Registry
- `src/games/gameScriptRegistry.ts`: スクリプト loader Registry
- `src/register/define/defineGameScript.ts`: スクリプト定義と一括登録
- `src/engine/GameScriptPlay/GameScriptManager.ts`: スクリプトの読み込み・実行管理
- `src/engine/GameScriptPlay/GameScriptsHandler.ts`: 実行結果のステップ処理

## 定義と実行

各スクリプトは `definition.ts` でキー、loader、Editor 用メタ情報、アイコンを定義します。メタ情報には入力欄と出力変数を宣言し、設定画面で利用します。

スクリプトは `ScriptClass` の `run` を実装し、`ScriptResult`(`steps`)を返します。返したステップは、変数の評価と slots の公開を行ってから、投稿とメッセージ生成に使います。画面に何も出さないツールは、空の `steps` を返します。

`run` には、入力値の `queryString`、きっかけのコメント、言語などの実行コンテキストを渡します。エディターの試し実行用の `sampleRun` と、状態を取得する `getGameState` は任意です。

## エラー

ビルドに含まれないスクリプトは、データ不一致として通知します。実行中のエラーは通知し、そのステップの結果は生成しません。

## 追加・登録

本家の標準スクリプトは、定義を `coreManifest` と、利用するパッケージの Manifest に追加します。詳細は [Registration](./Registration.md) を参照してください。

関連: [Generator](./Generator.md)、[Registration](./Registration.md)
