# ユーザー汎用タグ：データ構造の変更（user-tags-structure）

総覧：`user-tags-overview.md`。前提：前段（API 整理）の後。本分割では tags の型を `Record<string,string>` に統一する。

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

## UserStats の更新項目との関係

`title`・`team`・`score`・`tags`・`badges` は、いずれも既存の `update-user-stats` で更新する。データ構造や操作方法は項目ごとに異なるが、項目別の専用 API は作らない。

- `title` と `team` は `set` による置き換え。
- `score` は符号付き数値の加算（負数は減算）。
- `tags` は `Record<string,string>`。key 単位の置き換え。
- `badges` は既存の付与・削除操作を維持する。

この分割で変更する型は tags であり、他項目の型・意味は変更しない。`set.score` / `set.badges` / `grantUserAwards` の整理は前段で済ませる。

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
