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
