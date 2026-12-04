# UserStats 再設計 全体方針（分割作業の総覧）

状態: 方針決定済み（未実装） / 2026-12-04
対象: OmikujiBotV3 本体
範囲: UserStatsRecordSchema 周辺の責務・構造の見直しと、バッジ・称号機能の追加。作業は本メモ配下の分割メモ6件に分けて、複数のエージェントへ個別に依頼できる形にする。本メモは総覧であり、単独では実装を依頼しない。
経緯: 2026-12-04 の検討（UserStatsRecordSchema の責務と再設計に関する検討レポートへのセカンドオピニオン）で決定した内容をまとめたもの。

## 1. 目的

- 得点・チームなどの管理データに、バッジ（アプリ付与）と称号（二つ名）を加え、Product の UserBoard / UserComment などで表示できるようにする。
- わんコメ由来のバッジ（モデレーター／メンバー等）も取り込み、UsersConsole で「誰がメンバーで、どんなアイコンか」を表示できるようにする。
- あわせて、UserStats 周辺の責務の混在（保存形式と合成ビューの混同）を、層の分離によって解消する。

## 2. 前提（調査で確認済みの事実）

基準: OmikujiBotV3 main（2026-12-04 時点の調査）。

1. **永続化されているのは Record ではない。** `server/data/userStats.json` に保存されるのは `UserStatsControlSchema`（`src/types/api/userStats/UserStatsApi.ts`）で、実体は `UserStatsPatchSchema`（order / pinned / team / score / tags / badges）＋ rev / updatedAt / isManual / userName / isRemoved である（保存は `server/core/handlers/userStatsHandler.ts`）。
2. **UserStatsRecord は合成ビューである。** generator 側・サーバー側の双方にある `UserStatsManager`（`src/common/UserStats/UserStatsManager.ts`）が、コメント由来の値（UserName＋tc / no / isSyoken / giftPrice / lastVisit）に操作結果を重ねて保持する。サーバー側では「コメント由来の score は使わない（操作結果が正）」とされ、`buildUserList`（`server/core/utils/userList.ts`）が API 返却時に合成する。
3. **Manager のインスタンスは2つある。** generator 側（`src/generator/stores/createAppServices.ts`）とサーバー側（`server/core/services/userListService.ts`、LiveConsole が generator なしでも使えるようにするため）。UsersConsole の一覧（load-users）の名簿の出どころはサーバー側 Manager である。
4. **Manager の `drawWinner` と `getLatest` は呼び出し元がない**（定義のみ）。
5. **badges は既に配管だけ通っている。** Record / Patch / Control / UserListItem の全層に `badges: string[]` があるが、UsersConsole にバッジ編集 UI はなく、実質未使用である。また本来の形は `string` ではなく、わんコメの `CommentBadgeSchema`（`src/types/subscribe/SendCommentSchema.ts`）と同型の `{ url, label }` である。
6. **わんコメ由来のバッジは取り込まれていない。** コメント変換の唯一の入口 `OmikenCommentProcessor`（`src/sdk/subscribe/OmikenComment/OmikenCommentProcessor.ts`）は `data.badges` を OmikenComment に載せていない。`accessLevel`（owner / moderator / member 等の判定結果）は変換時に作られるが、Manager のレコードには保持されていない。
7. **StreamActivity は UserStats とは独立**で、独自の `StreamActivityUserSchema` を使う。この分離は維持する。
8. **generator から操作結果を変えることは現行規約で禁止**されている（`development/conventions/obs-server-access.md`：得点・チーム等の操作結果を変えてよいのは LiveConsole の手動操作だけ）。バッジ・称号のエンジン付与は、この規約への例外として条件付きで認める方針に変更する（分割メモ「エンジン付与」参照）。
9. **閾値判定は UserStats の関心事ではない。** 判定は `src/generator/scripts/trigger`（TriggerChecker / ExpressionChecker）が担当する。UserStats の API は付与リクエストを受けるだけとする。
10. **本プロダクトはリリース前**であり、保存データ・API の互換性は考慮しなくてよい。

## 3. 決まったこと（全体方針）

- **名称は変更しない。** UserStats* の命名は維持し、代わりに各層の定義を明記する（Record＝合成ビュー、Control＝永続化される操作結果、Patch＝外部から変更できるフィールド）。
- **ネスト化はしない。** フラットのまま、部品スキーマ（コメント由来／操作結果など）の合成で分類する。
- **Manager はコメント由来の小さいレコードだけを扱う。** 操作結果との合成は ControlSync／読み取り側の責務とする。
- **バッジは2種類を区別する。** (a) わんコメ由来バッジ：観測値。コメントのたびに最新化し、Manager の小さいレコード側に置く。(b) アプリ付与バッジ：管理値。Control 側に置き、ユーザーごとに `{ url, label }` を直接持つ（わんコメの前例に倣う）。表示側では別フィールドとして混ぜない。
- **tags はアプリ独自の管理値**として Control 側に置く（現行どおり）。
- **称号は Control の Patch に追加**し、console の手動付与と、エンジンからの付与（trigger の判定 → API）の両方を受ける。
- **エンジン付与の条件**（obs-server-access への例外の条件）：数値の累計の正はサーバーが持つ。generator は状態を持たず、加算量と付与の意図だけを送る。OBS リロード等による再送は許容する（付与操作は set／和集合で冪等にする）。
- **リセットは範囲を分ける。** 得点は簡単な操作でリセットできる。称号・バッジの消去は二重確認を取る。現行の「操作結果の全件リセット」はこの方針に合わせて変更する。

## 4. 分割作業の一覧と依存関係

| 順 | 分割メモ | 内容 | 依存 |
|---|---|---|---|
| 1 | user-stats-layer-separation.md | 層の分離（部品スキーマ化・Manager 小型化・未使用メソッド削除・定義の明記） | なし（最初にマージする） |
| 2 | user-stats-badges-title.md | badges の型変更（{url, label}[]）と称号の追加（スキーマ／永続化／同期／API） | 1 |
| 3 | user-stats-platform-badges.md | わんコメ由来バッジ (a) の取り込みと UsersConsole 表示 | 1（2 とはファイルが重なるため逐次） |
| 4 | user-stats-console-editing.md | UsersConsole の編集 UI（バッジ追加＝base64／称号編集） | 2 |
| 5 | user-stats-engine-grant.md | エンジン付与 API（add／set 操作）＋クライアント＋規約文書の例外追加 | 2 |
| 6 | user-stats-reset-scope.md | リセットの範囲分割と二重確認 UI | 2（5 とはサーバー側ファイルが重なるため逐次） |

- 各分割メモは、それ単独で「動く状態でマージできる」まとまりとする。
- Product 側（UserBoard / UserComment でのバッジ・称号表示）は本体側の 2・3 がマージされた後に別件として扱う。本一式には含めない。

## 5. 作業の進め方（全分割メモ共通）

- 対象は OmikujiBotV3 本体、ベースは main。作業ブランチは各分割メモに記載する。PR は作らず、ブランチへのプッシュまでとし、マージはユーザーが行う。
- 既存の設計・登録方式・命名規則に合わせる。依頼外の既存ファイル・共通定義は変更しない（必要な場合は理由と対象を説明して確認を取る）。
- 既存方式に沿ったテストを追加する。未実行のテスト・ビルドを実行済みと報告しない。
- 不明点は、推測で進めず、実装前に必要な点だけ質問する（回答済みの点は再質問しない）。

## 6. 残っていること

- OneSDK のコメントデータ（`Comment['data']`）にバッジが実際にどういう形で入っているかは、リポジトリ内からは確定できなかった。分割メモ 3 の実装時に実物で確認する。
- 称号フィールドの正式名、各 API へ追加するフィールドの正式名は、既存の命名規則に合わせて各分割メモの実装時に決める（候補は各メモに記載）。

## 受け入れ条件（全体）

- [ ] 分割メモ 1〜6 がすべてマージされ、各メモの受け入れ条件を満たしている。
- [ ] UsersConsole で、わんコメ由来バッジ（メンバー等）とアプリ付与バッジ・称号が区別して表示される。
- [ ] console の手動操作とエンジン付与の両方で、バッジ・称号を付けられる。
- [ ] StreamActivity の既存機能・データに影響しない。
