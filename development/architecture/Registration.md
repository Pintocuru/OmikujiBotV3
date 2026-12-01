# 登録の仕組み

## 役割

本家が提供する UI・レイアウト・ゲームスクリプト・Console 画面の登録機構を説明します。

本家の標準機能と Product 固有機能は、共通の Registry や拡張 API を利用しますが、定義と登録入口はそれぞれのリポジトリで管理します。

## Generator の Manifest

`src/register/defineManifest.ts` の `Manifest` は、パッケージが利用するレイアウトとゲームスクリプトを定義します。

- `layouts`: 利用するレイアウト。必須
- `games`: 利用するゲームスクリプト。任意

レイアウト定義は `defineLayout()` で作成し、利用する UI Runtime 定義も保持します。Manifest のレイアウトから UI Runtime が収集されるため、レイアウトと UI の対応表を別途重複して記述する必要はありません。

## Generator / Editor の登録

- `src/register/startGenerator.ts`: Manifest を登録して Generator を起動
- `src/register/startEditor.ts`: Manifest と Editor 定義を検査・登録して Editor を起動
- `src/register/registerManifest.ts`: Manifest のレイアウト、UI Runtime、ゲームスクリプトを登録

Generator 側は Manifest が指定する Runtime のみを登録します。Editor 側は、Manifest が使用する UI と渡された Editor 定義が過不足なく一致することを確認してから登録します。

## UI の定義

UI は `definition.ts` に Runtime と Editor の情報を定義します。

- Runtime: 配信画面の loader、アイコン、メッセージ仕様、UI 内部コンポーネント登録
- Editor: 編集画面・プレビューなどの loader
- Layout: 利用する UI Runtime とレイアウトコンポーネント

配布ビルドではコード分割を行わないため、Generator 用エントリーポイントから Editor の loader を import しない構成にします。Runtime と Editor を分ける場合は `defineUiRuntime()` / `withUiEditor()` を利用します。

## ゲームスクリプトの定義

ゲームスクリプトは `defineGameScript()` でキー、loader、Editor 用 meta、アイコンなどを定義します。`registerGameScriptDefinitions()` が関連情報をまとめて登録します。

本家の標準スクリプト一覧は `src/register/registerGameScripts.ts` で管理します。Product 固有スクリプトは Product 側の登録入口で管理します。

## Console 画面の定義

Console 画面は `defineConsoleView()` でキー、loader、表示メタ情報を定義します。`registerConsoleViewDefinitions()` に渡した画面だけが Registry に登録されます。

Console 画面は Generator の Manifest には含めません。配布ビルドで OBS 側の成果物に Console のコードが混入しないよう、Console の `console.ts` から別に登録します。

## 本家と Product の登録境界

本家の標準 UI・レイアウト・ゲームスクリプト・Console 画面は、本家の `src/register/` で管理します。

Product 固有の定義は Product リポジトリで管理します。開発時は Product 側の登録入口が本家の共通登録機構を利用し、Product のサブモジュールがない環境では本家単体で動作できる構成です。

Product 固有の登録関数や追加定義の詳細は [Product の構成資料](https://github.com/Pintocuru/OmikujiBotV3-Product/tree/main/development/architecture) を参照してください。

関連: [UI](./UI.md)、[Games](./Games.md)、[Console](./Console.md)、[Packages](./Packages.md)
