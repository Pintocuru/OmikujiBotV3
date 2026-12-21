# UI

## 役割

配信画面に表示する UI コンポーネントと、複数の UI を組み合わせるレイアウトの共通基盤です。

本家が提供する標準 UI と、Product が追加する UI は、同じ Registry・登録機構を利用します。商品固有 UI の一覧や実装詳細は [Product の構成資料](https://github.com/Pintocuru/OmikujiBotV3-Product/tree/main/development/architecture) を参照してください。

## 本家の標準 UI

現在、本家の `src/register/registerUi.ts` で標準 UI として登録するものは次のとおりです。

| UI             | 役割                                 |
| -------------- | ------------------------------------ |
| CharacterStage | キャラクターをステージ配置で表示     |
| CommentBubble  | BOT メッセージを吹き出しで表示       |
| KujibikiPanel  | BOT メッセージをパネル形式で表示     |
| GameRanking    | BOT メッセージをランキング形式で表示 |

この一覧は本家の登録定義に基づきます。Product 側で追加される UI は含みません。

## 構成

- `src/ui/`: 標準 UI 本体と共通 UI 機能
- `src/layout/`: レイアウトコンポーネント
- `src/types/ui/`: UI 設定データのスキーマ・型
- `src/register/define/defineUi.ts`: UI Runtime / Editor 定義と登録関数
- `src/register/registerUi.ts`: 本家の標準 UI 定義一覧
- `src/register/registerLayouts.ts`: 本家の標準レイアウト登録
- `src/ui/uiRegistry.ts`: UI・レイアウトの loader Registry
- `src/ui/uiLayoutMap.ts`: レイアウトと UI の対応情報

## 登録の考え方

UI は `definition.ts` に Runtime 側の情報を定義します。必要に応じて Editor 定義を分けて持たせます。

- Runtime: 配信画面の loader、アイコン、メッセージ仕様、UI 内部コンポーネント登録
- Editor: 編集画面やプレビューなどの loader
- Layout: 複数の UI Runtime を組み合わせる画面定義

Manifest に含まれるレイアウトから、そのレイアウトが利用する UI Runtime が登録されます。Editor は別途、Manifest が利用する UI と一致する定義を渡します。

## 表示と投稿の分離

UI の表示内容は slots で受け取るのが原則です。例外は commentBubble と CharacterStage の2つだけです。commentBubble は slots を使わず、フキダシ表示とわんコメへの投稿・読み上げが一体になっています。CharacterStage はキャラクター運搬のために bubble を使います。

commentBubble 以外の UI は全て slots を使い、表示だけを担います。わんコメへの投稿・読み上げが必要な場合は、シナリオの投稿step（kind: `post`）を別に置きます。表示stepの slots は `[[slot_<項目名>_<<userId>>]]` として公開されるため、投稿stepから同じ結果を参照でき、表示と投稿で同じ文言を二重に書く必要はありません。

新しい UI を作るときは、表示内容を slots の項目として定義し、`messageSpec` の `bubble` は `false` にしてください。`bubble: 'comment'` を使うのは commentBubble だけです（それ以外で宣言すると登録時に例外になります）。

## 表示

Generator は設定データの `ui.settings` に有効化された UI を Registry から取得します。レイアウトが指定されている場合は、個別 UI の表示に代えてレイアウトコンポーネントを表示します。

ビルドに含まれない UI やレイアウトが設定データに含まれる場合は、データ不一致として通知されます。

関連: [Generator](./Generator.md)、[Editor](./Editor.md)、[Registration](./Registration.md)
