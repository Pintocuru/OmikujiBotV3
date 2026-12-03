# ポイント集計コンポーネント 検討メモ

状態: 思考実験・方針メモ（未実装） / 2026-12-03
対象: OmikujiBotV3 本体（generator / LiveConsole / サーバー API）
範囲: GameLog のポイントを集計して表示するコンポーネントの置き場所・単位・表示範囲の検討のみ。実装は行っていない。

## 1. 目的

配信者のポイント集計を表示するコンポーネントを検討する。

- 集計対象は GameLog のポイント（`GameLog.score` の累計 = `userMap` の `totalPoints`）である。
- ユーザーの得点（`userStats` の `score`。LiveConsole の手動操作だけで変えるもの）とは別物であり、混ぜない（用語は `development/conventions/obs-server-access.md` に従う）。
- generator 単体（OBS の対話モードでの操作）でも、generator + console でも動く形を目指す。

## 2. 前提（調査で確認済みの事実）

基準: OmikujiBotV3 main（2026-12-03 時点の調査）。

1. **`server/api/actions.ts` は現状で過不足がない。** GET 12件 / POST 19件が `server/core/router.ts` のルーティングと1対1で一致する。一見重複する `loadUsers`（Console 用の合成一覧）と `loadUserStats`（Generator 用の差分ポーリング）は消費者が異なる。Product 側のアクションは `registerApiRoutes` で外から足せるため、本体の表はコア専用に閉じているのが正しい。
2. **保存と集計の単位は1配信である。** 1配信 = 1ファイル（`server/data/streams/<streamId>.json`）。`streamId` は generator 起動日時（例: `20261020-2130`）。サーバー側が追記のたびに配信内の `userMap`（`totalPoints` / `totalDraws` / `bestScore`）を集計済みである。
3. **Console の `src/console/App.vue` はシェルであり、画面一覧を持たない。** 標準画面の実体は `src/register/manifest/coreManifest.ts` の `coreConsoleViews`（EventPads / UsersConsole / GameLog の3つ）。画面の追加は `defineConsoleView` による登録で行い、`App.vue` の変更は不要である。
4. **ログの書き手は generator 側である。** OBS 側の GameRanking（`useGameLogSaver`）がメッセージごとに `append-game-log` を呼ぶ。Console は保存済みファイルを読むだけの閲覧者である。
5. **Console の GameLog 画面には、1配信・1 eventKey からユーザー別累計を作る純粋関数 `buildUserRows()` と表示テーブルが既にある**（`src/console/log/GameLog/scripts/summarizeState.ts`）。
6. **サーバー（わんコメプラグイン / 開発用 Express）がなければ、GameLog は保存されない**（saver は警告のみでログを残さない。再送キューは未実装）。これは既知の前提として許容する。

## 3. 決まったこと

### 3.1 単位は1配信を維持する

- 日をまたぐ集計は、単位を変えるものではない。複数の1配信（ファイル）を選び、各配信の `userMap` を userId で合算する。
- 期間は単位ではなく、どの配信を選ぶかのフィルターである。そのため、期間指定・集計系のアクションは新設しない。既存の `list-game-states` + `load-game-state`（eventKey 指定可）で足りる。
- 配信は開始日（streamId の日付）に属する。深夜をまたいだ配信を真夜中で切り分けることはしない。
- OBS のリロードで1回の配信が複数ファイルに割れても、合算で吸収できる。

### 3.2 合算ルール

- `totalPoints` / `totalDraws`: 配信をまたいで加算する。
- `bestScore` / 最終プレイ日時: 最大値を取る。
- 表示名・アイコン: 最も新しい配信のものを採用する。

### 3.3 共通部分は1本にする

- 合算の純粋関数は generator / console の両方から使える中立な場所に置く。現行の `summarizeState.ts` は `src/console/` 配下にあり、配布ビルドで Console のコードを OBS 側の成果物へ混入させない決まりのため、generator から直接 import できない。合算部分だけを切り出す。
- データ取得は既存の `gameStateApi`（`src/manager/services/gameStateApi.ts`）を共用する。新アクション・新スキーマ・新ストレージは不要である。

### 3.4 generator 版: 配信に映す、当日のみ

- generator に載せる以上、それは配信に映したいものである。映したくないものは console のみでよい、という役割分担にする。
- 表示範囲は**当日のみ**に固定する。当日の日付で始まる streamId のファイルだけを対象とする。
- OBS の対話モードで扱うため、ボタンは大きく・少なく・単純にする。期間選択を持たないことで操作は最小になり、残る操作は更新と eventKey 切り替え程度である。
- 登録は UI（kind）として Manifest に載せる。見た目は表ではなく、常時映るランキング表示を本筋とする。
- OBS 側からは読み取りのみであり、`obs-server-access.md` の規約（OBS 側が書くのは game-log だけ）に適合する。例外の追加は不要である。

### 3.5 console 版: 期間表示を担当する

- 期間での表示は console のみとする。複数日・任意の配信の束を選んで合算し、表形式で表示してよい。
- 登録は `defineConsoleView` で、カテゴリは `log`（記録・閲覧）とする。
- 配信に映らない場所であるため、操作の細かさや表示密度に制約はない。

## 4. 残っていること（未決定）

- コンポーネントの正式名称と、UI kind / Console 画面キーの名前。
- 配置先: コアのデータだけで成立するため本家の標準に置く候補だが、本家か Product かは未決定。
- 合算の eventKey の扱い: 同じ eventKey 同士に限るか、全 eventKey を混ぜるか。
- generator 版の表示デザイン: 表示する順位の範囲、更新間隔（自動更新の有無）など。
- `load-game-state` は userMap だけが必要でもログ全件を返すため、対象配信が多い場合は読み込み量が増える。現時点では許容し、必要になった場合の最適化候補としてのみ記録する。
- 実装は未着手である。
