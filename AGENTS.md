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

- 状態: 完了（コード変更・テスト追加・プッシュ済み。マージは依頼者が行う）
- 開始日: 2026-12-04
- ベース: main（分割 1・2 の変更が反映済み）
- 実施した内容:
  - src/types/OmikenComment/index.ts: OmikenCommentSchema に platformBadges を追加（{ url, label }[]）
  - src/sdk/subscribe/OmikenComment/platformFields.ts: OneSDK の badges（BaseBadge[]）を任意フィールドとして追加
  - src/sdk/subscribe/OmikenComment/OmikenCommentProcessor.ts: コメントの badges を url / label に絞って取り込み。未提供時は空配列。既存の accessLevel 判定・テスター分岐は維持
  - src/types/api/userStats/UserStatsRecordSchema.ts: UserStatsEntry のコメント由来情報に platformBadges / platformAccessLevel を追加。ControlFields は変更なし
  - src/common/UserStats/UserStatsManager.ts: recordComment のたびに platformBadges / platformAccessLevel を最新コメントで上書き
  - src/types/api/userStats/UserListSchema.ts / server/core/utils/userList.ts: UserListItem に platformBadges / platformAccessLevel を追加し、コメントユーザーから合成。手動ユーザーは [] / basic
  - src/console/control/UsersConsole/components/UserTable.vue / maps/UsersMessageMap.ts: バッジアイコン（全件）と配信者・モデレーター・メンバー表示を追加。一般・匿名・手動ユーザーの既存表示は維持
  - テスト: OmikenCommentProcessor.test.ts / UserStatsManager.test.ts を新規追加、userList.test.ts を更新
  - StreamActivity / userStats.json / ControlFields（アプリ付与 badges）には変更なし
- 判断:
  - API フィールド名は platformBadges と platformAccessLevel。アプリ付与 badges と区別する
  - OneSDK の公式型は BaseBadge { url: string; label: string; type?: string }。type は保持せず、共通 CommentBadgeSchema と同じ url / label のみを使用
  - バッジ表示は全件。アイコンサイズを小さくし、title 属性に label を設定
  - accessLevel は既存の UserAccessLevelSchema を利用
- 検証:
  - 依頼者から着手前に tsc / vitest のチェック済み（vitest は無視可能なエラー 1 件）との申告あり
  - 今回の GitHub API 経由の作業環境では、変更後の tsc / vitest は実行していない
- 残っている作業:
  - なし

## user-stats-console-editing（作業ブランチ: user-stats-console-editing）

- 状態: 完了（実装・テスト追加・ブランチへの反映済み。テスト／型チェック／ビルドは未実行）
- 開始日: 2026-12-04
- ベース: main（依頼者より分割 2・3 とも main マージ済みとの確認あり）
- 実施した内容:
  - UsersConsole の UserTable に編集ボタンを追加。アプリ付与バッジ（badges）と称号（title）を、わんコメ由来バッジ（platformBadges）と別に表示
  - UserBadgeTitleDialog.vue を追加。バッジの追加・削除と称号の設定・変更・クリアをダイアログ内で編集し、保存時にまとめて送る
  - useUsersConsole に setUserBadgeTitle を追加。既存 mutate / patchUser / sendUpdates の流れで楽観的反映し、失敗時は既存どおり再取得
  - badgeImage.ts / badgeImage.test.ts を追加。PNG / JPEG / WebP を受け付け、元画像 2 MiB 以下を検証
- 判断した点:
  - UI はユーザー行の編集ボタンから開く専用ダイアログ。score / team の行内操作を増やしすぎず、バッジ一覧と称号を一括編集できる
  - 画像は PNG / JPEG / WebP のみ。元ファイル 2 MiB 以下。読み込み後に縦横比を維持して最大辺 128 px に縮小し、透過を維持できる PNG data URL に変換して保存
  - 外部 URL の直接入力は追加しない。方針メモの画像ファイル取り込みを優先
  - バッジと称号は同じ set でまとめて置き換える。空の称号は空文字で保存
- 残っている作業:
  - ローカルで tsc / vitest / build を実行して確認する
  - 実機でダイアログ表示、画像読み込み、保存後の再読み込み、既存 score / team / pinned 操作を確認する
- ブロック要因:
  - GitHub API 経由の作業環境のため、ローカルの npm scripts は実行できない

## user-stats-engine-grant（作業ブランチ: user-stats-engine-grant）

- 状態: 完了（実装・テスト追加・ブランチへの反映済み。テスト／型チェック／ビルドは未実行）
- 開始日: 2026-12-04
- ベース: main（分割2・3・4の反映済み）
- 実施した内容:
  - UserStatsUpdateSchema に addBadges を追加。addScore / set と併用でき、バッジ追加は url + label の和集合で重複排除
  - server/core/utils/mergeUserStatsBadges.ts とテストを追加し、重複排除を純粋関数として検証
  - userStatsApi.grantUserAwards を追加。称号 set とバッジ add のみを受け付ける専用クライアント口を用意
  - src/generator/stores/UserStats/grantUserAwards.ts を追加。通信失敗を捕捉し、Generator の表示を止めない
  - obs-server-access.md に Generator からの称号・バッジ付与の例外条件を追記
- 判断した点:
  - API は既存 update-user-stats に addBadges 操作を追加。既存 set（Console のバッジ配列置換）と add（Generator の和集合）を分離
  - `ui-no-user-stats-api` は Generator からの import を既に許可し、`src/ui` / `src/games` / `src/engine` / `src/layout` を禁止しているため、ルール自体は変更せず、Generator の専用呼び出し口に限定
  - score の addScore は引き続き Console 専用。Generator の入口は称号・バッジに限定
- 残っている作業:
  - なし（分割6と連続して確認する場合は `user-stats-reset-scope` を参照）
- ブロック要因:
  - GitHub API 経由の作業のため、ローカルの tsc / vitest / build は未実行

## user-stats-reset-scope（作業ブランチ: user-stats-reset-scope）

- 状態: 完了（実装・テスト追加・ブランチへの反映済み。テスト／型チェック／ビルドは未実行）
- 開始日: 2026-12-04
- ベース: user-stats-engine-grant（分割5の変更を含む。マージ順は5→6）
- 実施した内容:
  - reset-user-stats に scope を追加し、score / management / awards / all を指定可能にした
  - 部分リセットでは対象ユーザーのフィールドだけを削除し、各ユーザーの rev / updatedAt を更新。baseRevision は維持し、load-user-stats の通常差分として generator に届くようにした
  - all は従来どおり users を空にし、baseRevision を進めて isFull を要求する
  - UsersConsole に得点・管理項目・称号／バッジの3区分を追加。称号／バッジは確認ダイアログを2段階にした
  - resetUserStatsControl の単体テストと、部分リセットを isFull=false の差分として取り込む UserStatsControlSync テストを追加
  - 分割5の addBadges 重複排除ヘルパーとテストもこのブランチに含め、分割5・6を連続して統合確認できる状態にした
- 判断した点:
  - リセットAPIは既存 reset-user-stats を維持し、必須 scope パラメータを追加
  - Cの3区分: score／management（team・order・pinned・tags）／awards（title・badges）
  - team / order / pinned / tags は「軽い側」の管理項目としてまとめ、称号・バッジより簡単な確認にした
  - awards は保存済み操作結果の全ユーザーが対象であることを明示し、2段階確認を必須化
  - 全件リセットは API の scope=all で維持。UI では3区分の操作を組み合わせれば同等の状態にできる
- 残っている作業:
  - ローカルで tsc / vitest / build を実行する
  - UsersConsole 実機で確認ダイアログと3区分の操作を確認する
  - 分割5を先に main へマージした後、このブランチを main へマージする
- ブロック要因:
  - GitHub API 経由の作業のため、ローカルの npm scripts は実行できない
