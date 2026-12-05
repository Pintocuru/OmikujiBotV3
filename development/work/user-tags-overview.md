# ユーザー汎用タグ（user-tags-overview）

UsersConsole で管理するユーザー情報の汎用 `tags` を、コメントから自動登録して利用できるようにするための総覧。あわせて、ユーザー情報更新 API の整理も今回の一式に含める。詳細な作業は分割メモに従う。

## 目的

tags は視聴者の属性を保持し、UI 側で表示・集計するための情報。

- 誕生日、都道府県、持ち物、役割・所属・状態などを扱う。
- 登録の主経路はコメントをきっかけにした gameScript による自動登録。UsersConsole は確認・訂正に使う。
- 集計は、その配信の名簿にいるユーザーを対象に、各ユーザーの tags から UI 側で導出する。

## データ仕様（確定）

- 型は `tags: Record<string, string>`。
- key は利用者が自由に決める分類名、value はその分類に対応する文字列1つ。
- 1つの key に複数値を持たせない。配列や複数値の集合は扱わない。
- 登録は key 単位の置換のみ。指定した key の value を新しい文字列で上書きする。
- value に空文字 `''` を指定した場合は、その key の値を空文字にする。key 自体は残す。
- key 自体の削除は UsersConsole でのみ行う。自動登録用のサーバー操作から key を削除できるようにはしない。
- UsersConsole の手動編集は、tags 全体を set する既存の更新方式を使える。
- 旧形式との互換性・移行処理は不要。リリース前のため、旧形式のデータがあれば破棄してよい。ファイル全体や他フィールドを守るための旧形式救済処理も追加しない。

## 前提

- tags は配信をまたいで永続化される。コメント由来の名簿は配信ごとに作られるため、既存の合成ビュー `UserStatsControlSync.getAll()` で、その配信に来ているユーザーの tags を参照できる。
- 前回登録したユーザーは、その配信で同じ属性を言い直さなくても、通常コメントで名簿に載れば以前の tags を使って集計できる。
- tags に登録日時や配信単位の履歴は持たせない。
- 集計値をイベントごとに加算保存せず、UI 側が名簿全員分の tags から毎回導出する。
- gameScript の `run(queryString, characterKey, omiken?)` はコメント本文を受け取る。入力欄は `meta.inputs` からエディターが生成する。
- tags は信頼性の高いプロフィールではない。誤登録・消失・リセットを許容し、重要な設定やゲーム進行状態の保存先にしない。UsersConsole で訂正できるようにする。
- 誕生日・都道府県など個人情報に関わる情報は、本人の任意登録を前提とする。

## サーバーアクセス方針

- 新しいエンドポイントは作らない。既存の `update-user-stats` を使う。
- 最新の `development/conventions/obs-server-access.md` に従い、Generator のエンジン／スクリプト層から `updateUserStats` を呼んでよい。
- `resetUserStats` は LiveConsole の手動操作専用。Generator／gameScript から呼ばない。
- サーバーがない場合や通信に失敗した場合も、gameScript の表示・処理を止めない。

## ユーザー情報更新 API の共通方針

ユーザー情報の変更入口は、既存の `update-user-stats` に集約する。`title` だけの専用付与 API など、項目ごとの別 API は増やさない。項目ごとに操作方法は異なってよいが、更新経路は共通にする。

- `title`：`set` で置き換える（二つ名）。
- `team`：`set` で置き換える。`null` で所属を解除する。
- `score`：`addScore` に数値を渡して加算する。負数は減算として扱い、直接設定（既存の `set.score` は前段の API 整理で削除）・別の減算操作は設けない。`0` は変化なし。
- `tags`：key 単位の置き換え操作 `setTag: { key, value }` を使う。型は `Record<string,string>` のまま。key は 1〜50 文字、value は 0〜200 文字。
- `badges`：付与・削除操作（`addBadges` / `removeBadges`）だけを同じ `update-user-stats` の中で使う。配列ごとの置換（`set.badges`）は設けず、バッジ専用の更新 API も増やさない。

Generator／gameScript／Console のいずれも、この共通 API を利用する。呼び出し可能な層や例外時の扱いは `development/conventions/obs-server-access.md` に従う。`resetUserStats` は引き続き Generator／gameScript から利用しない。

既存の `grantUserAwards()` は称号・バッジ専用の更新経路として残さない。前段の API 整理で、呼び出し箇所がないことを本体・Product 両方で確認したうえで削除し、称号・バッジの自動付与も共通 API を直接利用する。

## 分割と依存関係

0. `user-tags-api-cleanup.md` — 前段の API 整理（`set.score` / `set.badges` / `grantUserAwards` の削除）
1. `user-tags-structure.md` — 型・永続化・同期・load-users を `Record<string,string>` に統一
2. `user-tags-server-ops.md` — 既存 `update-user-stats` に key 単位の置換操作を追加
3. `user-tags-convention.md` — 現行規約との整合確認と依存チェックの見直し
4. `user-tags-register-script.md` — 汎用タグ登録 gameScript
5. `user-tags-console.md` — UsersConsole の表示・手動編集

## 全分割共通の進め方

- 作業ブランチは一式で1本（`user-tags`）とし、分割ごとに順番に積んでプッシュする。PR は作らない。マージはユーザーが行う。
- 既存の設計・登録方式・命名規則に合わせる。依頼外の既存ファイル・共通定義は変更しない。必要な場合は理由と対象を説明して確認する。
- 既存方式に沿ったテストを追加する。未実行のテスト・ビルドを実行済みと報告しない。
- 経過は AGENTS.md に記録する。

## 対象外

- 都道府県別人数などの集計 UI 本体。UI 側（Product 等）が既存の読み取りデータから導出する。
- 過去配信ぶんの閲覧・履歴。
- ScenarioStep への新 kind 追加、エンジン側でのコメント解析処理。
- 1つの key に複数値を持たせる機能。

## 残っていること

- 汎用タグ登録スクリプトの入力仕様（正規表現の書き方、固定値との切り替え）。
- 依存チェック（`ui-no-user-stats-api`）で、書き込みを許可する入口をどう限定するか。
