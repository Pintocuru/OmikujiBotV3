# バッジ型の是正と称号の追加（分割 2/6）

状態: 方針決定済み（未実装） / 2026-12-04
対象: OmikujiBotV3 本体
全体方針: `development/work/user-stats-redesign-overview.md`（必ず先に読むこと）
作業ブランチ: `user-stats-badges-title`（ベース main、PR なし、プッシュまで）
依存: 分割 1（user-stats-layer-separation）がマージ済みであること。

## 1. 目的

アプリ付与バッジ (b) と称号を、管理データ（操作結果）として正しく扱えるようにする。

- badges の型を実態に合わせて `string[]` から `{ url, label }[]` に是正する。
- 称号（二つ名）を新しいフィールドとして追加し、console の手動操作で付けられるようにする（編集 UI は分割 4、エンジン付与は分割 5 の担当。本分割はスキーマ／永続化／同期／API まで）。

## 2. 前提（調査で確認済みの事実）

基準: OmikujiBotV3 main（2026-12-04 時点の調査）。

- badges は Record / Patch / Control / UserListItem の全層に `z.array(z.string())` で既に存在するが未使用（全体方針の前提 5）。
- バッジの本来の形は `CommentBadgeSchema`（`src/types/subscribe/SendCommentSchema.ts`）の `{ url: string, label: string }` と同型である。
- 操作結果の書き込み口は `update-user-stats`（`UserStatsPatchSchema` が変更可能フィールドを決め、`UserStatsControlSchema` として `server/data/userStats.json` に永続化される）。
- generator への反映は `UserStatsControlSync` の差分同期（load-user-stats の since ポーリング）で、対象フィールドは `Pick<UserStatsRecord, 'score' | 'team' | 'order' | 'pinned' | 'tags' | 'badges'>` として明示されている。
- 本プロダクトはリリース前のため、保存データ・API の互換性は考慮しなくてよい（全体方針の前提 10）。旧形式（string[]）の読み替え処理は入れない。

## 3. 決まったこと

- バッジは**ユーザーごとに `{ url, label }` を直接持つ**（共有マスター＋ID 方式は採らない。わんコメの前例に倣う）。
- url には base64 の data URL が入ることを許容する（分割 4 の編集 UI で使う）。
- 称号は**1ユーザーに1つの文字列**とする（複数称号・称号の履歴は扱わない）。
- badges と称号は操作結果（Control）の管理値であり、StreamActivity には入れない。

## 4. やること

1. **バッジ型の共有化**：`{ url, label }` のバッジ型を、送信用（SendCommentSchema）と管理用（UserStats）の両方から使える置き場所に定義する。既存の CommentBadgeSchema を共通の場所へ移すか、管理側で同型を定義するかは、既存の型配置の慣例に従う（二重定義で形がずれうる状態は避ける）。
2. **badges の型変更**：UserStatsRecordSchema（分割 1 の部品スキーマのうち操作結果の部品）、UserStatsPatchSchema、UserStatsControlSchema、UserListItemSchema の badges を `{ url, label }[]` に変更する。あわせて Mock 生成（`src/common/MockUser/`）と関連テストを追随させる。
3. **称号フィールドの追加**：称号を Record / Patch / Control / UserListItem の全層に追加する。未設定は空（フィールドの既定値の付け方は、既存フィールドの慣例に合わせる）。
4. **同期の追随**：UserStatsControlSync の対象フィールドに称号を加え、バッジの比較（isSame）を含めて正しく差分反映されるようにする。
5. **サーバー側の追随**：userStatsHandler の更新処理と buildUserList の合成に、称号と新しいバッジ型を反映する。update-user-stats で称号とバッジを従来の set（置き換え）で変更できること。

## 5. やらないこと

- UsersConsole の編集 UI（分割 4 の担当）。本分割では API とデータ層まで。
- エンジンからの付与操作（add 等）の追加（分割 5 の担当）。本分割の書き込みは set（置き換え）のみ。
- わんコメ由来バッジ (a) の取り込み（分割 3 の担当）。フィールド名が (a) と衝突しないよう注意する（(a) は別フィールドになる予定）。

## 6. 残っていること（実装時の決定事項）

- 称号フィールドの正式名は既存の命名規則に合わせて決める（候補: `title`）。
- バッジ型の置き場所（共通化の方法）は既存の型配置を読んで決める。

## 受け入れ条件

- [ ] badges が全層で `{ url, label }[]` になっており、型のずれがない（コンパイル／型チェックで確認できる）。
- [ ] update-user-stats でバッジと称号を設定でき、サーバー再起動後も保持される（userStats.json に保存される）。
- [ ] load-users と load-user-stats の両方に、バッジと称号が新しい形で現れる。
- [ ] generator 側に差分同期でバッジと称号が反映される。
- [ ] 関連するテストが追加・更新され、既存テストが通る。
