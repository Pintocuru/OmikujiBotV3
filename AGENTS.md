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

- 状態: 完了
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
- Product submodule を `e3d071e` でコミット・push し、本体を `09204afe` でコミット・push した。

### 決めたこと
- 方針メモに従い、tags を `Record<string,string>` に統一する。旧形式の変換・救済は追加しない。
- management リセットで tags が消える現行の範囲を維持し、空値は `{}` とする。

### 残っていること
- なし

### 詰まっている点
- なし

## ユーザー汎用タグ 分割2: サーバー側の操作（ブランチ: user-tags）

- 状態: 完了（patch 提出。プッシュは GitHub 連携ツールが 403 のためできず、依頼者が適用する）
- 開始日: 2026-12-05
- 方針メモ: development/work/user-tags-server-ops.md（受け入れ条件の正）

### やったこと
- 分割1が `user-tags` にプッシュ済みであることを AGENTS.md で確認した。
- 総覧・本分割の方針メモと、`UserStatsApi.ts`・`userStatsHandler.ts`・`userStatsApi.ts`・既存テストを読んだ。
- `UserStatsUpdateSchema` に `setTag: { key, value }`（`UserTagSetSchema`）を追加し、`userStatsHandler.updateUserStats` に適用処理を追加した。
- `userStatsHandler.updateUser.test.ts` に `setTag` のテストを追加した（置換・他 key 不変・空文字・不正入力・適用順序・複数更新の順序）。
- 方針メモと総覧に、決めた操作名・適用順序・上限値を反映した。
- `userStatsHandler.updateUser.test.ts` を実行し、28 テスト成功（こちらで実行済み）。tsc・全体テスト・lint は未実行。

### 決めたこと
- 操作名とリクエスト形状は既存 API の命名規則に合わせ、`setTag: { key, value }`（1更新につき1組）とした。複数 key は同じ userId の更新を配列に並べる。
- 適用順序は `set` → `setTag` → `addScore` → `removeBadges` → `addBadges`。同じ userId の更新が複数あるときは配列の順。
- 上限値は key 1〜50 文字（空白だけ不可、`__proto__` 不可）、value 0〜200 文字。tags の key 数の上限は設けない。
- `__proto__` の拒否は、userId と同様にハンドラーで `isSafeRecordKey` を使う（型定義側にサーバーのユーティリティを持ち込まない）。
- クライアントの `userStatsApi.updateUserStats` は `UserStatsUpdateType` をそのまま受けるため変更しない。

### 残っていること
- 依頼者による tsc・全体テスト・lint の実行（未実行）。
- patch の適用とプッシュ（依頼者）。

### 詰まっている点
- GitHub 連携ツールの書き込みが 403 で、プッシュできない。

## ユーザー汎用タグ 分割3: 規約・依存チェックの確認（ブランチ: user-tags）

- 状態: 完了
- 開始日: 2026-12-05
- 方針メモ: development/work/user-tags-convention.md（受け入れ条件の正）

### やったこと
- `user-tags` ブランチが最新（`origin/user-tags` と一致）であることを確認した。
- 必読資料（`user-tags-overview.md`、`user-tags-convention.md`、`obs-server-access.md`）を確認した。
- `tools/depcruise/dependency-cruiser.config.ts` の `ui-no-user-stats-api` ルールを更新し、表示専任モジュール（`src/ui` / `src/layout`）および `src/engine` / `src/games` の非入口からの import 禁止を維持しつつ、gameScript の実行入口（`src/games/scripts/.+/execute.ts`）からの import のみを許可した。
- `tools/depcruise/dependency-cruiser.config.test.ts` を追加し、許可・禁止境界の単体テスト（3件）を作成した。
- `npx vitest run tools/depcruise/dependency-cruiser.config.test.ts`（3件成功）、`npm run tsc`（成功）を確認した。

### 決めたこと
- gameScript の配置構造（`src/games/scripts/<category>/<name>/execute.ts`）に合わせ、`from.pathNot` に `^src/games/scripts/.+/execute\\.ts$` を指定して書き込み入口を限定する。

### 残っていること
- `depcruise` 完了確認後のコミット・プッシュ。

### 詰まっている点
- なし


## ユーザー汎用タグ 分割4: 汎用タグ登録 gameScript（ブランチ: user-tags）

- 状態: 完了（GitHub 連携ツール経由で user-tags に反映済み）
- 開始日: 2026-12-05
- 方針メモ: development/work/user-tags-register-script.md（受け入れ条件の正）

### やったこと
- `user-tags` ブランチに分割2（サーバー側 setTag 操作）と分割3（gameScript execute.ts から userStatsApi を許可する依存チェック）が含まれることを確認した。
- 総覧・本分割の方針メモ、CommentBot、GameScript の meta / params / execute 構造、userStatsApi、HTTP 利用不可処理を確認した。
- tool スクリプト `UserTagRegister` を追加し、key・値の決め方・固定値・正規表現の入力を `meta.inputs` に定義した。
- Zod スキーマで入力を検証し、正規表現のキャプチャグループ1を `setTag` で登録する実装を追加した。抽出不一致・空抽出・不正な正規表現は登録しない。
- HTTP 不可・omiken 不在・userId 不在時は終了し、API 通信失敗も捕捉して空の ScriptResult を返すようにした。
- `coreManifest` にスクリプトを登録し、登録一覧テストを更新した。
- `execute.test.ts` に固定値・正規表現・不一致・不正パターン・HTTP 不可・ユーザー情報不在・通信失敗・sampleRun のテストを追加した。
- 追記（2026-12-05）: i18n 文言が未登録でエディターにキーが表示されていたため、`ScenarioMapMessages` に ja/en の gameMeta / gameParams を追加し、mode 選択肢（fixed / regex）のラベルも表示できるようにした。

### 決めたこと
- スクリプトキーは `UserTagRegister`、入力 mode は `fixed` / `regex`。
- 固定値では空文字もそのまま登録できる。正規表現抽出では空文字を登録しない。
- key / value の検証上限は、サーバー側 `UserTagSetSchema` と合わせて key 50 文字・value 200 文字。pattern は 500 文字まで。
- 変更は `setTag` のみとし、他の UserStats 項目や key 削除には触れない。

### 残っていること
- 依頼者による tsc・テスト・ビルドの実行（未実行）。

### 詰まっている点
- なし

## ユーザー汎用タグ 分割5: UsersConsole の表示・手動編集（ブランチ: user-tags）

- 状態: 完了
- 開始日: 2026-12-05
- 方針メモ: development/work/user-tags-console.md（受け入れ条件の正）

### やったこと
- 分割4完了後の `user-tags` 先端（84d2121）をベースにした。
- ユーザー行に tags を key/value のチップで表示するようにした（空のときは何も出さない）。
- 既存の二つ名・バッジ編集ダイアログにタグ編集欄を追加し、key の追加・削除、value の訂正・空文字化をできるようにした。保存は `updateUserStats` の set で Record 全体を送る。
- タグの下書き変換・検証（`scripts/userTags.ts`）とテストを追加した。key は前後の空白を取り除き、1〜50 文字・空白のみ不可・`__proto__` 不可、value は 0〜200 文字、key 重複はエラーにする。
- 文言は `UsersMessageMap` に追加し、management リセットでタグが消える旨をダイアログに表示した。
- 関連 Vitest 4 ファイル 48 テスト成功、`npm run tsc` 成功を確認した。

### 決めたこと
- 編集 UI は新しいダイアログを作らず、既存の二つ名・バッジ編集ダイアログにタグ欄を足す形にした。
- key・value とも空の追加途中の行は保存時に無視する。value だけある行はエラーにして保存しない。

### 残っていること
- 実画面での見た目確認（依頼者）。

### 詰まっている点
- なし
