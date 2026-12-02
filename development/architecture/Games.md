# Games

## 役割

Generator から呼び出されるゲーム・ツール用スクリプトの共通実行基盤です。おみくじのステップからスクリプトを実行し、結果に応じたステップ列やランキングメッセージなどを返します。

本家が管理するスクリプトと Product が追加するスクリプトは、共通の定義・Registry・実行契約を利用します。Product 固有スクリプトの一覧と仕様は [Product の構成資料](https://github.com/Pintocuru/OmikujiBotV3-Product/tree/main/development/architecture) を参照してください。

## 本家のスクリプト

本家の `src/register/registerGameScripts.ts` では、現在次のスクリプトを登録します。

- Game: `GouseiSuika`
- Tool: `CommentBot`

この一覧は本家の登録定義に基づきます。Product 側のスクリプトは含みません。

## 構成

- `src/games/scripts/game/`: ゲームスクリプト
- `src/games/scripts/tool/`: ツール系スクリプト
- `src/games/shared/`: 複数スクリプトで共有する処理
- `src/games/types/`: スクリプトの実行契約・メタ情報の型
- `src/games/gameScriptMeta.ts`: スクリプトのメタ情報 Registry
- `src/games/gameScriptRegistry.ts`: スクリプト loader Registry
- `src/register/define/defineGameScript.ts`: スクリプト定義と一括登録
- `src/engine/GameScriptPlay/GameScriptManager.ts`: スクリプトの読み込み・実行管理

## 定義と実行

各スクリプトは `definition.ts` でキー、loader、Editor 用メタ情報、アイコンなどを定義します。登録関数は loader・meta・アイコン・リンクをまとめて Registry に登録します。

スクリプトは実行契約に従って `run` を実装し、`ScriptResult` として実行結果を返します。設定画面はメタ情報を利用して入力欄や出力変数を構成します。

ビルドに含まれていないスクリプト ID が設定データに存在する場合は、データ不一致として扱われます。

## 追加・登録

本家の標準スクリプトは本家側の登録定義に追加します。Product 固有スクリプトは Product 側の登録入口で追加し、本家の一覧へ混在させません。

関連: [Generator](./Generator.md)、[Registration](./Registration.md)
