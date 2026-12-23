# 登録の仕組み

## 役割

本家が提供する UI・レイアウト・ゲームスクリプト・Console 画面の登録機構を説明します。登録した定義だけが利用できます。

## Generator の Manifest

`src/register/manifest/defineManifest.ts` の `Manifest` は、パッケージが利用する機能を定義します。

- `layouts`: 利用するレイアウト。必須
- `games`: 利用するゲームスクリプト。任意
- `componentSets`: UI 内部コンポーネントのセット選択。必須
- `postOnlyUis`: 表示せず、わんコメへの投稿・読み上げだけに使う UI kind。任意

### componentSets

コンポーネントセットを持つ UI は、使うセットを指定します。セットが1つでも指定が必要です。選んだセットだけが登録されます。

例: `{ commentBubble: ['bubble'] }` は、CommentBubble のフキダシセットだけを登録します。

存在しないセット名、選択漏れ、空配列は、登録時に例外になります。セットを持たない UI は記述しません。指定するセットがない場合は `componentSets: {}` とします。

### postOnlyUis

指定した UI 宛ての message step は、表示部品がなくてもデータ不一致になりません。同じ UI を、レイアウトの `uis` や `componentSets` にも指定すると例外になります。`ui.settings` にその UI の設定がある場合は、不一致として扱います。

## Generator / Editor の登録

- `src/register/start/startGenerator.ts`: Manifest を登録して Generator を起動
- `src/register/start/startEditor.ts`: Manifest と Editor 定義を登録して Editor を起動
- `src/register/manifest/registerManifest.ts`: レイアウト、UI Runtime、ゲームスクリプトの登録

レイアウトは `defineLayout()` で定義し、利用する UI Runtime を `uis` に指定します。UI Runtime はレイアウトから収集されるため、対応表を別に記述する必要はありません。

Generator は Runtime だけを登録します。Editor は、`src/register/editor/uiEditorAttachments.ts` の添付表から Editor 定義を導出して登録します。パッケージ側で一覧を書く必要はありません。

## UI の定義

- Runtime: 各 UI の `definition.ts` で、`defineUiRuntime()` を使って配信画面の loader やメッセージ仕様などを定義
- Editor: 添付表で、編集画面やプレビューなどの loader を定義
- Layout: 利用する UI Runtime とレイアウトコンポーネントを定義

配布ビルドはコード分割をしないため、Generator 側から Editor の loader を import しません。

本家以外で追加する UI は、`registerUiEditorAttachment()` で Editor 定義を添付表に追加します。同じ kind の二重登録は例外になります。

## ゲームスクリプトの定義

ゲームスクリプトは `defineGameScript()` で、キー、loader、Editor 用 meta、アイコンを定義します。Manifest の `games` に指定したものを、`registerGameScriptDefinitions()` でまとめて登録します。

## Console 画面の定義

Console 画面は `defineConsoleView()` で、キー、loader、表示メタ情報を定義します。`registerConsoleViewDefinitions()` に渡した画面だけが登録されます。

Console 画面は Manifest に含めません。OBS 側の成果物に Console のコードが混入しないよう、`console.ts` から `startConsole()` で登録します。

## 本家の標準定義

本家の全部入りの定義は `src/register/manifest/coreManifest.ts` にあります。標準のレイアウトとゲームスクリプトは `coreManifest`、Console 画面は `coreConsoleViews` で指定します。開発用であり、配布パッケージからは import しません。

関連: [UI](./UI.md)、[Games](./Games.md)、[Console](./Console.md)、[Packages](./Packages.md)
