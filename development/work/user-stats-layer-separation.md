# UserStats 層の分離（分割 1/6）

状態: 方針決定済み（未実装） / 2026-12-04
対象: OmikujiBotV3 本体
全体方針: `development/work/user-stats-redesign-overview.md`（必ず先に読むこと）
作業ブランチ: `user-stats-layer-separation`（ベース main、PR なし、プッシュまで）
依存: なし。本一式の土台であり、他の分割作業より先にマージする。

## 1. 目的

UserStatsRecord が「保存形式」と誤解される構造を解消し、責務を次の3層に分離する。

- コメント由来の観測値（Manager が扱う小さいレコード）
- 操作結果（サーバーが永続化する Control。ここでは形を変えない）
- 合成ビュー（読み取り側が作る Record / UserListItem）

## 2. 前提（調査で確認済みの事実）

基準: OmikujiBotV3 main（2026-12-04 時点の調査）。詳細は全体方針の前提 1〜4 を参照。

- 永続化の実体は `UserStatsControlSchema`（`server/data/userStats.json`、`server/core/handlers/userStatsHandler.ts`）。
- `UserStatsManager`（`src/common/UserStats/UserStatsManager.ts`）は generator 側とサーバー側の2箇所で使われ、レコードに操作結果のフィールド（score / team / order / pinned / tags / badges）まで含めて保持している。
- サーバー側では操作結果が正であり、Manager 側の同名フィールドは使われていない（`server/core/utils/userList.ts` の buildUserList、`server/core/services/userListService.ts` の seedCommentUsers が score を 0 で潰している）。
- 操作結果を Manager のレコードへ重ねているのは generator 側の `UserStatsControlSync`（`src/generator/stores/UserStats/UserStatsControlSync.ts`）だけである。
- Manager の `drawWinner` と `getLatest` は呼び出し元がない。
- 現在の Record は `...UserNameSchema.shape` の合成で組み立てられている（`src/types/api/userStats/UserStatsRecordSchema.ts`）。部品スキーマ合成の前例は既にある。

## 3. やること

1. **部品スキーマへの分解**：UserStatsRecordSchema を、性質ごとの部品スキーマの合成で組み立てる形に再構成する。少なくとも「ユーザー識別（UserName 由来）」「コメント由来の統計（tc / no / isSyoken / giftPrice / lastVisit）」「操作結果（score / team / order / pinned / tags / badges）」を部品として分ける。実行時の形はフラットのまま変えない（ネスト化はしない）。
2. **Manager の小型化**：UserStatsManager が保持するレコードを、コメント由来の小さいレコード（識別＋コメント統計）に限定する。操作結果のフィールドは Manager のレコードに持たせない。
3. **合成の移設**：操作結果との合成は、generator 側では UserStatsControlSync（または読み取り側）が担う形に移す。サーバー側は現行どおり buildUserList で合成する（この分割ではサーバー側の合成方式は変えない）。移設後も、generator の画面がリアクティブに合成結果を読める現行の性質（shallowReactive な Map 前提）を壊さないこと。
4. **未使用メソッドの削除**：Manager の `drawWinner` と `getLatest` を削除する。
5. **定義の明記**：各スキーマ・クラスの冒頭コメントに、その層の責務を明記する（Record＝合成ビューであり保存形式ではない、Control＝永続化される操作結果、Patch＝外部から変更できるフィールド、Manager＝コメント由来の名簿）。
6. **呼び出し元の追随**：Manager のレコード形の変更に伴い、利用側（`src/generator/stores/`、`server/core/services/userListService.ts`、Mock 生成 `src/common/MockUser/`、テスト）を追随させる。外部 API（load-users / load-user-stats / update-user-stats）のリクエスト・レスポンス形式は変えない。

## 4. やらないこと

- badges の型変更と称号の追加（分割 2 の担当）。
- わんコメ由来バッジの取り込み（分割 3 の担当）。この分割では、小さいレコードに後からフィールドを足せる構造にしておくことだけを意識する。
- スキーマ・型・API の名称変更。
- ネスト化。
- StreamActivity への変更。

## 5. 残っていること（実装時の確認事項）

- 小さいレコードの型名・部品スキーマのファイル配置は、既存の `src/types/api/userStats/` の構成と命名規則に合わせて決める。
- generator 側の合成の置き場所（ControlSync 内で完結させるか、読み取り用の薄い層を足すか）は、現行の利用箇所を読んだうえで、変更範囲が最小になる方を選ぶ。

## 受け入れ条件

- [ ] UserStatsManager の保持するレコードから操作結果のフィールドが無くなり、コメント由来の値だけになっている。
- [ ] generator で、コメント受信時にユーザー情報が従来どおり表示・更新される（操作結果の反映を含む）。
- [ ] UsersConsole のユーザー一覧（load-users）が従来どおり返る。
- [ ] 外部 API のリクエスト・レスポンス形式に変更がない。
- [ ] `drawWinner` / `getLatest` が削除され、参照が残っていない。
- [ ] 層の責務が各ファイルの冒頭コメントに明記されている。
- [ ] 既存テストが通り、レコード形の変更に伴うテストが追加・更新されている。
