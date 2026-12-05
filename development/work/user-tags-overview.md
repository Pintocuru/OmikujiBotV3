# ユーザー汎用タグ（user-tags-overview）

UsersConsole で管理するユーザー情報の汎用 `tags` を、実際に使える機能にするための総覧。
方針は本書、作業は分割メモ（後述）ごとに進める。

## 目的

tags の目的は「一度登録したら、あとは来てコメントするだけで参加になる、視聴者の属性メモ」。

- 配信企画で視聴者の属性を集める（誕生日、都道府県、持ち物、役割・所属・状態など）。
- 登録はコメントをきっかけに自動で行う。手動登録だけでは、おみくじBOT のメリット（コメントで完結する手軽さ）が生きない。
- 集めた情報は UI 側が使う。例：都道府県企画では、その配信の名簿にいる人について tags からキーを引き、値ごとに集計して表示する。

## 前提（調査で確認済み）

- 既存の `tags` は `UserStatsControlFieldsSchema` の `string[]` として、スキーマ・永続化（`server/core/handlers/userStatsHandler.ts`、`data/userStats.json`）・差分同期（`UserStatsControlSync`）・`load-users` の `UserListItem` まで全層に配線済みだが、設定する UI・表示する UI・読む消費者がどこにもなく休眠状態。
- 永続化は配信をまたいで残る（枠の概念はない）。コメント由来の名簿は配信ごとに作られるため、合成ビュー（`UserStatsControlSync.getAll()`）に出るのは「その配信でコメントした人＋手動ユーザー」だけ。
- リセット範囲は現行どおり `management`（team / order / pinned と同枠）。score リセットでは消えない。
- gameScript の `run(queryString, characterKey, omiken?)` はコメント本体を受け取る。tool スクリプトの CommentBot は `run()` 内で直接 HTTP 投稿し、空の ScriptResult を返す前例がある。
- gameScript の入力欄は `meta.inputs` の宣言からエディターが自動生成する（GameScriptParamFields）。

## 決まったこと

- データ構造は案C：`tags: { key: string, value: string }[]`。分類（key）を利用者側で自由に決め、同じ key に複数の値を持てる。現行の `string[]`（案A）から移行する。消費者がいない今が移行コスト最小。
- 集計対象は「その配信に来ている人の中での内訳」。都道府県企画は配信枠で区切るもので、コメントさせること自体が目的のため、過去に登録した全員の累計は作らない。読み取り面は既存の `getAll()` で足り、新しい読み取り API は作らない。
- 前回登録した人は、その配信で都道府県を言い直さなくても、通常コメントだけで集計に入る。それが tags の目的そのもの。タグに「いつの配信で登録したか」は持たせない。
- 集計はイベントで +1 を積むのではなく、UI 側が名簿全員ぶんの tags から毎回導出（computed）する。値の変更・削除・リロードで破綻しないため。
- 登録の実行は gameScript で完結させる。やることは API を叩くことであり、エンジン（OmikujiResultProcessor や ScenarioStep の新 kind）で処理する話ではない。ScenarioStepType に新 kind は追加しない。
- 規約（development/conventions/obs-server-access.md）は変更する。`updateUserStats` は Generator／スクリプトからも呼んでよい。`addScore` の二重加算は起こりうるが許容する（冪等化は条件にしない）。`resetUserStats` は LiveConsole 専用のまま（Generator からはできない）。
- 新しいエンドポイントは作らない。増やすのは既存 `update-user-stats` の操作語彙だけ。
- tags は信頼性の高いプロフィールとして扱わない。リセット・削除が容易で、消失してもエンジンの動作に影響しないこと。重要な設定やゲーム進行状態の保存先にしない。誤登録しても UsersConsole で訂正できる前提で自動登録を許容する。
- 誕生日・都道府県など個人情報に関わる情報は、本人の任意登録を前提とする。

## 分割と依存関係

1. `user-tags-structure.md` — 案C への移行（型・永続化・同期・load-users）
2. `user-tags-server-ops.md` — サーバー側の操作語彙（key 置換／追加／削除）。1 の後
3. `user-tags-convention.md` — 規約の改訂と依存チェックの見直し。2 と並行可、4 の前提
4. `user-tags-register-script.md` — 汎用タグ登録 gameScript。2・3 の後
5. `user-tags-console.md` — UsersConsole の表示・手動編集（訂正用）。1 の後なら着手可

## 全分割共通の進め方

- 作業ブランチは一式で1本（`user-tags`）とし、分割ごとに順番に積んでプッシュする。PR は作らない。マージはユーザーが行う。
- 既存の設計・登録方式・命名規則に合わせる。依頼外の既存ファイル・共通定義は変更しない（必要なら理由と対象を説明して確認する）。
- 既存方式に沿ったテストを追加する。未実行のテスト・ビルドを実行済みと報告しない。
- 経過は AGENTS.md に記録する（他エージェントへの引き継ぎ用）。

## 対象外

- 集計 UI 本体（都道府県別カウントの表示など）。UI 側（Product 等）が `getAll()` から導出して作るもので、本体側の作業に含めない。
- タグの過去配信ぶんの閲覧・履歴。tags は現時点の属性メモであり、記録（得点・チームの記録や GameLog）とは混ぜない。
- エンジン（ScenarioStep）への新 kind 追加。

## 残っていること

- key / value の長さ、ユーザーあたりの件数などの上限値（検証の具体値）。
- 汎用タグ登録スクリプトのパラメータ詳細（正規表現パターンの書き方、固定値との切り替え方法）。
- 依存チェック（ui-no-user-stats-api）の新しい形の具体案（分割3・4で決める）。
