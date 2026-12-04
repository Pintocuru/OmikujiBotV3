successfully downloaded text file (SHA: c47f2686e2f3028e4a3e0c0ba1bb318f24c5ca2c)# AGENTS.md

## user-stats-layer-separation（作業ブランチ: user-stats-layer-separation）

- 状態: 完了（コード変更・プッシュ済み。マージは依頼者が確認して行う。テスト・ビルドは未実行のため、マージ前に実行を推奨）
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
  - なし（コードは完了）。テスト・ビルドの実行は下記ブロック要因により未実施
- ブロック要因:
  - この環境からは vitest / typecheck / build を実行できない（GitHub API 経由のみの作業のため）。受け入れ条件の「既存テストが通り」は未検証。マージ前にテストの実行を推奨

## user-stats-badges-title（作業ブランチ: user-stats-badges-title）

- 状態: 作業中（コード変更・テスト追加・プッシュ済み。マージは依頼者が確認して行う。テスト・ビルドは未実行）
- 開始日: 2026-12-04
- ベース: main ではなく user-stats-layer-separation（分割 1 が未マージのため、依頼者の指示で同ブランチをベースにした）
- 実施した内容:
  - src/types/core/CommentBadge.ts（新規）: バッジ型 { url, label } の共通スキーマ CommentBadgeSchema（+ type CommentBadgeType）を定義。src/types/core/index.ts で export
  - src/types/subscribe/SendCommentSchema.ts: ローカル定義だった CommentBadgeSchema を src/types/core から import する形に変更（形・名前は変更なし）
  - src/types/api/userStats/UserStatsRecordSchema.ts: UserStatsControlFieldsSchema の badges を z.array(CommentBadgeSchema).default([]) に変更。称号 title: z.string().default('') を追加
  - src/types/api/userStats/UserStatsApi.ts: UserStatsPatchSchema の badges を z.array(CommentBadgeSchema).optional() に、title: z.string().optional() を追加。型アサート (_PatchMatchesRecord / _PatchMatchesControlFields) は変更なしで通る構成
  - src/types/api/userStats/UserListSchema.ts: UserListItemSchema の badges を z.array(CommentBadgeSchema).default([]) に、title: z.string().default('') を追加
  - src/generator/stores/UserStats/UserStatsControlSync.ts: DEFAULT_FIELDS / toFields に title を追加（title ?? ''）
  - server/core/utils/userList.ts: buildUserList の両マッピングに title: control?.title ?? '' を追加（badges はそのまま control?.badges ?? []）
  - server/core/handlers/userStatsHandler.ts: コード変更なし。update-user-stats の set は既存のスプレッドで title / badges も置き換えられ、UserStatsControlSchema として userStats.json に保存される
  - テスト: UserStatsControlSync.test.ts（badges を { url, label } に追随し、title/badges の合成・差分反映・isFull 置き換えのテストを追加）、userList.test.ts（title/badges の合流テストを追加）
  - Mock (src/common/MockUser/) は変更なし。ダミーに badges/title を作っておらず、schema の default (badges: [] / title: '') で parse が通る
- 判断した点:
  - 称号のフィールド名は title（方針メモの候補。既存の命名規則・周辺フィールドと矛盾しない一意な名前）
  - バッジ型の置き場所は src/types/core（BaseSchema など共有の素スキーマを置く慣例の場所）。CommentBadgeSchema を移動して二重定義を避けた（依頼書の実装内容 1 で明示された選択肢）
  - 未設定の既定値は tags / team などの慣例に合わせ、title は空文字 default('')、badges は default([])
  - 差分同期の isSame について: 分割 1 で isSame による上書き防止は廃止されており（読み取り時合成）、apply が操作結果を丸ごと差し替えるため、badges / title も差分（rev 越え分）がそのまま反映される。比較処理の追加は不要と判断した
- 残っている作業:
  - なし（コードは完了）。テスト・ビルドの実行は下記ブロック要因により未実施
- ブロック要因:
  - この環境からは vitest / typecheck / build を実行できない（GitHub API 経由のみの作業のため）。受け入れ条件の「コンパイル／型チェックで確認できる」「既存テストが通り」は未検証。マージ前に npm run の typecheck / test / build の実行を推奨


## user-stats-platform-badges（作業ブランチ: user-stats-platform-badges）

- 状態: 作業中
- 開始日: 2026-12-04
- ベース: main（分割 1・2 の変更が反映済み）
- 実施予定:
  - OneSDK の CommentData.badges（BaseBadge[]: url / label / optional type）を確認し、コメント変換で { url, label }[] を取り込む
  - UserStatsEntry に platformBadges / platformAccessLevel を追加し、Manager でコメントごとに最新値へ更新
  - UserListItemSchema / buildUserList にプラットフォーム由来情報を別フィールドで追加（手動ユーザーは空・basic）
  - UsersConsole のユーザー行にバッジアイコンと accessLevel を表示
  - 変換・Manager・buildUserList のテストを追加
- 判断:
  - API フィールド名は `platformBadges` と `platformAccessLevel`。アプリ付与 `badges` と区別する
  - OneSDK のバッジは公式型 `BaseBadge { url: string; label: string; type?: string }`。アプリ内の共通バッジ型に合わせて url / label のみ保持する
  - バッジ表示は全件（横幅を占有しないようアイコンサイズを小さくし、label を title に設定）
  - accessLevel は既存の `UserAccessLevelSchema` の値を保持する
- 検証:
  - 依頼者より tsc / vitest 実行済み、vitest は無視可能なエラー 1 件のみとの申告あり。今回の作業後に同じ環境での再実行は未実施
- 残っている作業:
  - 実装・テスト追加・差分確認・プッシュ