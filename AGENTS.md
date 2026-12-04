# AGENTS.md

## 2026-12-04: team-score-add

- UsersConsole の TeamBars にチーム別の得点加算 UI を追加。
- 数値入力は全チーム共通。正数で加算、負数で減算する。
- 対象ユーザーは操作時点の users 一覧から team が一致する全員を抽出する。
- 既存の update-user-stats と chunkUpdates を利用し、200件単位で順次送信する。サーバー API は追加しない。
- 純粋関数 buildTeamScoreUpdates と chunkUpdates のテストを追加。

## 2026-12-04: score-record-viewer

- `score-record-save` ブランチ上で、旧 StreamActivity 閲覧画面を得点・チーム記録の一覧・詳細画面へ置き換え。
- 記録の一覧取得・削除 API を追加。削除時も `nextNumber` を維持し、欠番を再利用しない。
- 旧活動閲覧専用 API / クライアント / 型 / 画面 / デモ生成を撤去。`streamActivityService` と UsersConsole の load-users 連携は維持する。
