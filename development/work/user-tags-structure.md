# ユーザー汎用タグ：データ構造の変更（user-tags-structure）

総覧：`user-tags-overview.md`。本分割では tags の型を `Record<string,string>` に統一する。

## 目的

既存の `tags: string[]` を、分類名と単一の文字列値を持つ `Record<string,string>` に変更し、全層の型を揃える。

## やること

- `UserStatsControlFieldsSchema` の tags を `Record<string,string>` に変更する。
- 影響範囲の型・既定値・合成処理を追随させる：
  - `UserStatsPatchSchema`（set の tags）
  - `UserStatsControlSchema`／永続化（`data/userStats.json`）
  - `UserListItemSchema`（load-users）
  - `UserStatsControlSync` の合成（`toFields` / DEFAULT_FIELDS）
  - `server/core/utils/userList.ts` の合成
  - UsersConsole 側のローカル型・リセット処理（空の tags は `{}`）
  - Mock 生成（`MockGenerators.ts`）など、tags を組み立てる箇所
- リセット範囲は変更しない（management リセットで tags が消える現行の扱いを維持）。

## 旧データの扱い

- リリース前の変更なので、旧形式 `string[]` との互換性・変換・マイグレーションは実装しない。
- 旧形式の tags を含むデータがあれば、その tags データは破棄してよい。
- 旧形式を救済するための個別読み飛ばし・復元処理は追加しない。

## やらないこと

- key 単位のサーバー操作の追加。これは分割2で行う。
- 表示・編集 UI。これは分割5で行う。
- 複数値を配列で保持する仕組み。

## 受け入れ条件

- tags を含む UserStats の読み書き（update → load-user-stats / load-users）が `Record<string,string>` の形で往復する。
- 空の tags は `{}` として扱われる。
- 関連テストが通る（型変更で落ちた既存テストは追随させる）。
