# AGENTS.md

## ユーザー汎用タグ 分割0: 前段の API 整理（ブランチ: user-tags）

- 状態: 完了（patch 提出。プッシュは GitHub 連携ツールが 403 のためできず、依頼者が適用する）
- 開始日: 2026-12-05
- 方針メモ: development/work/user-tags-api-cleanup.md（受け入れ条件の正）

### やったこと
- `UserStatsPatchSchema` から `score` / `badges` を外し、`UserStatsControlSchema`（保存形式）に明示的に持たせた。型の対応検査も新しい形に合わせた。
- UsersConsole の得点直接入力（`setScore`）を、現在値との差分を `addScore` で送る形に変更した（差分 0 は送らない。差分は `scoreDelta`）。
- `grantUserAwards`（`userStatsApi` のメソッドと Generator 側ラッパー）を削除した。
- `userStatsApi.ts` のコメント、`obs-server-access.md`、`conventions/README.md` の古い参照を更新した。
- テストを追加した（`scoreDelta`、`userStatsHandler.updateUser.test.ts`）。

### 決めたこと
- `set` に `score` / `badges` を送られてもエラーにはせず、スキーマが取り除くので適用されない（zod 既定の挙動）。
- `grantUserAwards` の呼び出しは本体の grep で定義以外になし。Product は依頼者が「使われていないはず」と回答。

### 残っていること
- 依頼者による tsc・テストの実行（未実行）。
- `tools/depcruise/dependency-cruiser.config.ts` のコメント（得点は LiveConsole だけ）は分割3で見直す。

### 詰まっている点
- なし

## ユーザー汎用タグ 分割1: データ構造の変更（ブランチ: user-tags）

- 状態: 進行中
- 開始日: 2026-12-05
- 方針メモ: development/work/user-tags-structure.md（受け入れ条件の正）

### やったこと
- 分割0は main に適用済みとの依頼者回答を確認した。
- main から作業ブランチ `user-tags` を作成した。
- Product submodule の追随も依頼者の了承を得て、同名の作業ブランチ `user-tags` を作成した。
- 総覧・本分割の方針メモと対象コードを確認した。
- UserStats の Patch / ControlFields / load-users の tags を Record 型にし、API コメントも追随させた。
- 永続化・load-users・Generator 合成・UsersConsole の reset と mock 生成を `{}` / Record に追随させた。
- Product のユーザーボードプレビューも Record 型に追随させた。
- 更新→load-user-stats / load-users の往復と空 tags を含む関連テストを更新・追加した。
- `npm run tsc` 成功。関連 Vitest 7 ファイル、53 テスト成功。

### 決めたこと
- 方針メモに従い、tags を `Record<string,string>` に統一する。旧形式の変換・救済は追加しない。
- management リセットで tags が消える現行の範囲を維持し、空値は `{}` とする。

### 残っていること
- Product submodule と本体の変更をコミット・プッシュする。
- プッシュ後のブランチ・作業ツリーを確認する。

### 詰まっている点
- なし（Product submodule の変更も含める了承済み）。
