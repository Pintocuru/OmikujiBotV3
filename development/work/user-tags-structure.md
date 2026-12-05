# ユーザー汎用タグ：データ構造の移行（user-tags-structure）

総覧：`user-tags-overview.md`。本分割はデータ構造（案C）への移行だけを行う。

## 目的

既存の `tags: string[]`（案A）を、分類名と値を持つ配列（案C）に移行し、全層の型を揃える。

## やること

- `UserStatsControlFieldsSchema` の tags を `{ key: string, value: string }[]` に変更する。key は利用者側が自由に決める文字列。同じ key に複数の値を持てる。同じ key + value の重複は持たない（検証・正規化は分割2のサーバー側操作と合わせて担保する。本分割では型と素通しの配線まで）。
- 影響範囲の型をすべて追随させる：
  - `UserStatsPatchSchema`（set の tags）
  - `UserStatsControlSchema`／永続化（`data/userStats.json` の読み込み。既存ファイルに `string[]` 形式が残っている場合は、読めない要素として落とすか空として扱い、ファイル全体を壊さない）
  - `UserListItemSchema`（load-users）
  - `UserStatsControlSync` の合成（`toFields` / DEFAULT_FIELDS）
  - `server/core/utils/userList.ts` の合成
  - UsersConsole 側のローカルな型・リセット処理（`useUsersConsole.ts` の `next.tags = []` 等）
  - Mock 生成（`MockGenerators.ts`）など、tags を組み立てる箇所
- リセット範囲は変更しない（management で tags が消える現行の扱いを維持）。

## やらないこと

- サーバー側の差分操作（key 置換／追加／削除）の追加。分割2で行う。本分割では set（配列ごと置換）の形だけを案Cに合わせる。
- 表示・編集 UI。分割5で行う。

## 前提

- tags の消費者はまだ存在しないため、互換のための変換・移行処理は最小でよい。ただし永続化ファイルの読み込みで全体が壊れないことだけは守る。

## 受け入れ条件

- tags を含む UserStats の読み書き（update → load-user-stats / load-users）が案Cの形で往復する。
- 旧形式（string[]）を含む userStats.json を読み込んでも、サーバーが起動し、他のフィールドが失われない。
- 関連テストが通る（型変更で落ちた既存テストは追随させる）。
