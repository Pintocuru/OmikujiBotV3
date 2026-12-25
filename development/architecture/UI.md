# UI

## 役割

配信画面に表示する UI コンポーネントと、複数の UI を組み合わせるレイアウトの共通基盤です。

## 本家の標準 UI

`src/register/manifest/coreManifest.ts` のレイアウトで利用する UI は次のとおりです。

| UI             | 役割                                       |
| -------------- | ------------------------------------------ |
| CommentBubble  | BOT メッセージを吹き出しで表示             |
| CharacterStage | キャラクターをステージ上に配置して表示     |
| KujibikiPanel  | おみくじや占いの結果をパネルで表示         |
| GameRanking    | ランキングを表示                           |
| UserComment    | 反応したコメントと結果をレス風に表示       |
| UserBoard      | ユーザーの得点・チームを表示               |
| CookieCounter  | 同時接続数や高評価数などのカウンターを表示 |

CharacterStage は、CommentBubble と KujibikiPanel のレイアウトに含まれます。

## 構成

- `src/ui/`: 標準 UI 本体と共通 UI 機能。UI ごとの定義は各フォルダの `definition.ts`
- `src/layout/`: レイアウトの定義(`<名前>.layout.ts`)とコンポーネント(`<名前>.vue`)
- `src/types/ui/`: UI 設定データのスキーマ・型
- `src/types/generator/scripts/BotMessageSlotMap.ts`: slots とメッセージ仕様
- `src/register/define/defineUi.ts`: UI の定義と登録関数
- `src/register/define/defineLayout.ts`: レイアウトの定義
- `src/register/editor/uiEditorAttachments.ts`: UI kind と Editor 定義の対応表
- `src/ui/uiRegistry.ts`: UI・レイアウトの loader Registry
- `src/ui/uiLayoutMap.ts`: レイアウトと UI の対応情報

## 登録の考え方

- Runtime: `definition.ts` で、配信画面の loader、アイコン、メッセージ仕様、UI 内部コンポーネント登録を定義します。
- Editor: 添付表で、編集画面やプレビューの loader を定義します。配信画面に Editor のコードを含めないため、Runtime とは分けます。
- Layout: 利用する UI Runtime を `uis` に指定します。UI が1つでもレイアウトを定義します。

Manifest のレイアウトから UI Runtime が登録されます。UI 内部コンポーネントのセットは、Manifest の `componentSets` で選びます。

## 表示と投稿の分離

BOT メッセージの表示内容は slots で受け取るのが原則です。

- CommentBubble は slots を使わず、フキダシ表示とわんコメへの投稿・読み上げが一体になっています。
- CharacterStage は slots とキャラクターを使います。投稿はできません。
- UserBoard と CookieCounter は、slots ではなくユーザー統計や配信の数値を表示します。

CommentBubble 以外の UI は表示だけを担います。投稿・読み上げが必要な場合は、シナリオに投稿step(`post`)を置きます。表示stepの slots は `[[slot_<項目名>_<<userId>>]]` として公開されるため、投稿stepから同じ結果を参照できます。

BOT メッセージを表示する UI は、すべて slots で受け取ります(CommentBubble の本文は `slots.message`)。

- `usesCharacter`: キャラクターを選択できます。
- `postSlots`: 投稿文に入れる slot です。宣言した UI だけ、message step の投稿 ON/OFF(`post`)を使えます。`slots` の部分集合にします。
- `postByDefault`: 新規 message step の投稿を ON にします。`postSlots` が必要です。

## 表示

Generator は、`ui.settings` に設定がある登録済みの UI を表示します。レイアウトが指定されている場合は、レイアウトを表示します。

ビルドに含まれない UI やレイアウトが設定データに含まれる場合は、データ不一致として通知します。

関連: [Generator](./Generator.md)、[Editor](./Editor.md)、[Registration](./Registration.md)
