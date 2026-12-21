# 登録の仕組み

## 役割

本家が提供する UI・レイアウト・ゲームスクリプト・Console 画面の登録機構を説明します。

本家の標準機能と Product 固有機能は、共通の Registry や拡張 API を利用しますが、定義と登録入口はそれぞれのリポジトリで管理します。

## Generator の Manifest

`src/register/manifest/defineManifest.ts` の `Manifest` は、パッケージが利用するレイアウトとゲームスクリプトを定義します。

- `layouts`: 利用するレイアウト。必須
- `games`: 利用するゲームスクリプト。任意
- `componentSets`: UI 内コンポーネントのセット選択。必須。コンポーネントセットを登録する UI は、その UI kind の選択が必須。単一セットの UI も例外ではない
- `postOnlyUis`: 表示せず、わんコメへの投稿・読み上げだけに使う UI kind。任意。その UI 宛ての message step は表示部品が無くてもデータ不一致にならない(投稿は uiKey を見ない)。レイアウトの `uis` / `componentSets` にも書くのは矛盾として登録時に例外になる。`ui.settings` にその UI の設定がある場合は従来どおり不一致として扱う

`componentSets` の例:`{ commentBubble: ['bubble'] }` → CommentBubble はフキダシセットだけを登録・同梱し、messageBoard セットは含まれない。存在しないセット名、選択漏れ、空配列は登録時に例外になる。

セットを持たない UI は `componentSets` に記述しません。セット選択が不要なパッケージも、`componentSets: {}` を指定します。本体の開発用 `coreManifest` では、利用する全セットを明示します。単一セットの UI も `standard` などのセット名を指定します。

レイアウト定義は `defineLayout()` で作成し、利用する UI Runtime 定義も保持します。Manifest のレイアウトから UI Runtime が収集されるため、レイアウトと UI の対応表を別途重複して記述する必要はありません。

## Generator / Editor の登録

- `src/register/start/startGenerator.ts`: Manifest を登録して Generator を起動
- `src/register/start/startEditor.ts`: Manifest を受け取り、エディター定義を導出して検査・登録したうえで Editor を起動
- `src/register/manifest/registerManifest.ts`: Manifest のレイアウト、UI Runtime、ゲームスクリプトを登録(componentSets の選択もここで渡す)

Generator 側は Manifest が指定する Runtime のみを登録します。Editor 側は、エディター定義を `src/register/editor/uiEditorAttachments.ts` の添付表から導出し、Manifest が使用する UI と過不足なく一致することを確認してから登録します。

エディター定義の一覧をパッケージ側で手書きする必要はありません。Product 固有 UI は、Product 側の添付登録モジュール(`registerUiEditorAttachment()`)で kind → editor を登録します。

## UI の定義

UI は `definition.ts` に Runtime の情報を定義します。

- Runtime: 配信画面の loader、アイコン、メッセージ仕様、UI 内部コンポーネント登録
- Editor: 編集画面・プレビューなどの loader(`uiEditorAttachments` が持つ)
- Layout: 利用する UI Runtime とレイアウトコンポーネント

配布ビルドではコード分割を行わないため、Generator 用エントリーポイントから Editor の loader を import しない構成にします。本体の既知 UI のエディターは `uiEditorAttachments.ts` に、lazy import で添付します。Product 固有 UI では `defineUiRuntime()` / `withUiEditor()` を使って 1 定義にまとめてよい(その場合、Product 側の添付登録モジュールが editor を登録する)。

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
