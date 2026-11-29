# 登録の仕組み(UI・ゲームスクリプト・コンソール画面)

## 役割

機能(UI・ゲームスクリプト・コンソール画面)を追加するときの登録の窓口と手順をまとめます。Clone した人が、自分の機能を足せることを目標にしています。

## 基本の考え方

1機能 = 1つの `definition.ts` です。登録に必要な情報(loader・エディター・アイコン・メタ情報など)を、その機能のフォルダの `definition.ts` に集めます。`src/register/` の一覧に定義を足すと、登録が一括で行われます。

| 機能 | 定義を作る関数 | 登録する関数 | 一覧を持つファイル |
| ---- | -------------- | ------------ | ------------------ |
| UI | `defineUi` | `registerUiDefinitions` | `src/register/registerUi.ts` |
| ゲームスクリプト | `defineGameScript` | `registerGameScriptDefinitions` | `src/register/registerGameScripts.ts` |
| コンソール画面 | `defineConsoleView` | `registerConsoleViewDefinitions` | `src/register/registerConsoleViews.ts` |

3つとも `src/register/define*.ts` にあります。同じ `key` を2回渡すと、登録時に例外になります。

## UI を足す

1. `src/ui/<役割>/<名前>/` に UI を作る(本体 `<名前>.vue`、`editor/`、`components/` など)。
2. 同じフォルダに `definition.ts` を作る。

   ```ts
   export const liveClockUi = defineUi({
     kind: 'liveClock',            // UI種別のキー(uiKey)
     icon: 'Clock',                // エディターのアイコン(本体の既知 UI は UiKindMap にあるので省略)
     loader: () => import('./LiveClock.vue'),
     editor: { editor: () => import('./editor/LiveClockEditor.vue'), preview: () => import('./editor/LiveClockMessagePreview.vue') },
     messageSpec: { bubble: 'comment', slots: LiveClockSlotMap }, // 省略可
     registerComponents: registerStandardClockComponents,         // 省略可
   })
   ```

   `editor` は、プレビューやスロット編集がなければ `() => import(...)` だけで足ります。
3. 本体の UI は `src/register/registerUi.ts` の `knownUiDefinitions` に足す(`KnownUiKind` に足し漏れると型エラー)。本体以外(Product など)の UI は、自分の入口(`registerPrivate.ts` の `uiDefinitions` など)で `registerUiDefinitions` に渡す。`UiKind` は未知のキーを受け入れるので、本体の型に足す必要はない。
4. 本体の UI の `messageSpec` は、`src/types/generator/scripts/BotMessageSlotMap.ts` の `UiMessageSpecs` に置いている。本体以外の UI は `defineUi` の `messageSpec` に書く。
5. レイアウトを持つなら、`src/register/registerLayouts.ts` と `src/ui/uiLayoutMap.ts` にも足す(レイアウトは定義の外にある)。
6. エディターに出す文言は i18n に足す。

登録の順序は `registerUiDefinitions` が扱います。エディターの登録はアイコンを読むので、アイコンを先に登録する必要があります。この順序を自分で気にする必要はありません。

## ゲームスクリプトを足す

1. `src/games/scripts/<game|tool>/<名前>/` に `execute.ts` と `meta.ts` を作る(契約は [Games](./Games.md))。
2. 同じフォルダに `definition.ts` を作り、`key`・`loader`・`meta`・`icon`(解説ページがあれば `link`)を書く。`link` は `docsLink(解説md, バナー画像)` で作る。
3. `src/register/registerGameScripts.ts` の配列に足す。
4. ja / en の文言(`mapText.gameParams` / `mapText.gameOutputs`)を足す。

loader・meta・アイコン・リンクが1つの定義から同時に登録されるので、片方だけ登録して漏れることはありません。

## コンソール画面を足す

1. `src/console/<control|log|game>/<名前>/` に `<名前>.vue` を作る。
2. 同じフォルダに `definition.ts` を作り、`key`・`loader`・`meta`(表示名・アイコン・カテゴリ・起動方式)を書く。
3. `src/register/registerConsoleViews.ts` の配列に足す。タブの並び順は、この配列の並び順。
4. 配布パッケージに入れるなら、そのパッケージの `console.ts` で `registerConsoleViewDefinitions([...])` に渡す。

## パッケージでの登録

配布パッケージの入口は、そのパッケージで使う機能だけを登録します(`registerAll` は開発用の全部入りです)。

- ゲームスクリプトとコンソール画面は、使う定義を `registerGameScriptDefinitions` / `registerConsoleViewDefinitions` に渡します。
- UI は、OBS 側(`main.ts`)とエディター側(`editor.ts`)で登録を分けます。
  - OBS 側は `registerUiRuntimes`(アイコン・loader・メッセージ仕様・UI内コンポーネント)を使い、エディターを含めません。
  - エディター側は、OBS 側と同じ登録に続けて `registerUiEditors` を使います。
  - 両方まとめて登録する `registerUiDefinitions` は、開発用の全部入りで使います。
- 1つの UI だけを出す小さなパッケージは、`definePackage`(`src/register/definePackage.ts`)でも登録できます。

### OBS 側にエディターを入れない(`defineUiRuntime` / `withUiEditor`)

配布ビルドはコード分割をしません。そのため、`defineUi` の定義にエディターの loader があると、登録しなくても OBS 側の配布物にエディターのコードが入ります。

OBS 側の入口で使う UI は、`definition.ts` を2つの export に分けます(本体の UI は、すべてこの形です)。

```ts
export const fooRuntime = defineUiRuntime({ kind: 'foo', loader: () => import('./Foo.vue') })
export const fooUi = /* @__PURE__ */ withUiEditor(fooRuntime, () => import('./editor/FooEditor.vue'))
```

- `main.ts` 側は `fooRuntime` だけを import します。
- `fooUi` の `/* @__PURE__ */` を消すと、`fooUi` が使われなくてもエディターが同梱されます(OmikujiBot の main を非圧縮でビルドして測ると、約 200KB 増えました)。`src/register/uiDefinitionPure.test.ts` が、付け忘れを検出します。
- 開発用の全部入り(`registerAll`)だけで使う UI は、`defineUi` を1つ書くだけで構いません。

### アイコン

- 本体の既知 UI のアイコンは、`src/maps/OmikujiData/ui/UiKindMap.ts` の `knownUiKindIcons` に書きます(`KnownUiKind` の足し漏れは型エラー)。配布パッケージのエディターは `registerAll` を通らないので、定義の登録には頼れません。この UI は `definition.ts` の `icon` を省略します。
- 本体以外の UI(Product など)は、`definition.ts` の `icon` を書きます。エディター側の入口で `registerUiEditors` / `registerUiDefinitions` を呼ぶと、一緒に登録されます。

## 同期漏れの検査

`src/register/checkRegistration.ts` の `collectRegistrationProblems()` が、登録の食い違いを文字列の一覧で返します(問題がなければ空)。次を検出します。

- UI: アイコン・エディター・メッセージ仕様の未登録、エディターのアイコンが登録順のずれで異なる、エディターだけの登録
- レイアウト: 登録したレイアウトが `uiLayoutMap` にない、対応表のUIが未登録
- ゲームスクリプト: meta・アイコン・リンクの未登録
- コンソール画面: loader だけ(タブに出ない)、meta だけ

`src/register/registerAll.test.ts` が本体の全部入り登録を、`packages/OmikujiBot/register.test.ts` が配布パッケージ(OmikujiBot)の登録を、`products/src/register/registerPrivate.test.ts` が Product を含めた全部入り登録を検査します。機能を足したら、次を実行してください。

```bash
npx vitest run src/register packages/OmikujiBot products/src/register
```

関連: [UI](./UI.md)、[Games](./Games.md)、[Console](./Console.md)、[Packages](./Packages.md)
