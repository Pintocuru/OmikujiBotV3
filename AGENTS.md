# AGENTS.md

## user-stats-layer-separation（作業ブランチ: user-stats-layer-separation）

- 状態: 作業中 → コード変更・プッシュ済み（マージは依頼者が確認して行う。受け入れ条件の残項目は下記参照）
- 開始日: 2026-12-04
- 実施した内容:
  - src/types/api/userStats/UserStatsRecordSchema.ts: UserStatsRecordSchema を部品スキーマの合成で再構成（UserStatsIdentitySchema＝ユーザー識別／UserStatsCommentStatsSchema＝コメント由来の統計／UserStatsControlFieldsSchema＝操作結果）。コメント由来の小さいレコードとして UserStatsEntrySchema（type UserStatsEntry）を追加。実行時の形はフラットのまま
  - src/types/api/userStats/UserStatsApi.ts: 冒頭コメントに層の責務を明記。Patch と部品スキーマ（ControlFields）の対応を検査する型アサートを追加。API の形は変更なし
  - src/common/UserStats/UserStatsManager.ts: 保持レコードを UserStatsEntry（識別＋コメント統計）に限定。drawWinner / getLatest を削除。update の型をコメント由来の値に縮小
  - src/generator/stores/UserStats/UserStatsControlSync.ts: 操作結果との合成を担う形に移設（getRecord / getAll を追加）。操作結果の保存先 Map も shallowReactive を渡せるようにし、computed で読めばコメント・操作結果の両方に追従する。isSame による上書き防止は読み取り時合成になったため削除
  - src/generator/stores/createAppServices.ts: ControlSync に shallowReactive な Map を渡す
  - server/core/services/userListService.ts: getCommentUsers の戻り型を UserStatsEntry に。seedCommentUsers は名簿に載せるフィールドへ射影（score などのダミー値は名簿に載せない）
  - server/core/utils/userList.ts: buildUserList の引数型を UserStatsEntry に変更（ロジック・戻り値は変更なし）
  - テスト: createAppServices.test.ts（追随＋合成のテスト追加）、userList.test.ts（追随）、UserStatsControlSync.test.ts（新規追加）
  - 外部 API（load-users / load-user-stats / update-user-stats / seed-mock-users）のリクエスト・レスポンス形式は変更なし
- 判断した点（依頼者に確認して決定済み）:
  - 小さいレコードの型名は UserStatsEntry、部品スキーマは UserStatsRecordSchema.ts にまとめて定義
  - generator 側の合成は UserStatsControlSync に getRecord/getAll を追加する形（読み取り専用の薄い層は作らない）。既存の generator の読み取りは profileImage と getUniqueCount のみで、操作結果を読むのはテストだけのため、変更範囲が最小になる
  - Manager の update は削除指定外のため残し、型だけ縮小（操作結果の反映用途は ControlSync へ移設済み）
- 残っている作業:
  - なし（コードは完了）。ただし下記のブロック要因により、テスト・ビルドはこの作業では実行できていない
- ブロック要因:
  - この環境からは vitest / typecheck / build を実行できない（GitHub API 経由のみの作業のため）。受け入れ条件の「既存テストが通り」は未検証。マージ前にテストの実行を推奨
