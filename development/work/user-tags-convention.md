# ユーザー汎用タグ：規約・依存チェックの確認（user-tags-convention）

総覧：`user-tags-overview.md`。最新の規約 `development/conventions/obs-server-access.md` を前提にする。

## 目的

汎用タグ登録 gameScript が、現行の OBS サーバーアクセス規約に沿って `updateUserStats` を利用できるようにする。規約本文の改訂を前提にせず、依存チェックの制約を確認・調整する。

## 現行規約で確認できること

- `updateUserStats` は LiveConsole の手動操作だけでなく、Generator のエンジン／スクリプト層からも呼んでよい。tags の自動登録は許可される用途。
- `resetUserStats` は LiveConsole の手動操作だけ。Generator／gameScript から呼ばない。
- サーバーがない場合の書き込み失敗は呼び出し側で捕捉し、Generator の表示・処理を止めない。
- `addScore` は再送で二重加算されうる。今回の tags 登録は key 単位の置換であり、同じ内容の再送で結果が変わらないようにする。

## 共通 API の利用範囲

`title`・`team`・`score`・`tags`・`badges` の更新は、すべて既存の `update-user-stats` を入口とする。項目ごとの専用 API を増やさない。

- `title` と `team` は `set`、`score` は符号付き `addScore`、`tags` は key 単位の置き換え、`badges` は既存の付与・削除操作を使う。
- `score` の負数は減算として扱う。直接設定（`set.score` は前段の API 整理で削除）や別の減算 API は追加しない。
- `grantUserAwards()` は前段の API 整理で削除する。称号・バッジの自動付与も共通 API（`set.title` / `addBadges`）を直接利用し、専用入口を新たな依存先にしない。

依存チェックでは、これらの更新を行う許可入口を明示し、表示専任モジュールからの直接アクセス禁止は維持する。

## やること

- `ui-no-user-stats-api` の現状を調べ、最新規約と整合するように見直す。
- `src/ui` / `src/layout` など表示専任の場所からの import は禁止を維持する。
- 書き込みの入口となる gameScript または共有ヘルパーからの import のみを許可する形を検討し、許可・禁止の境界を明確にする。
- チェックの変更には、許可する入口と禁止する場所のテストを追加する。
- 実装前に、既存の依存チェックの構造と gameScript の配置を確認して許可範囲を決める。

## やらないこと

- `obs-server-access.md` の内容を、既に記載されている方針と重複して書き換えること。
- `resetUserStats` を Generator／gameScript から呼べるようにすること。
- 表示専任モジュールからの直接アクセスを広く許可すること。

## 受け入れ条件

- 現行規約だけで許可事項・禁止事項・理由を確認できる。
- 依存チェックが許可した書き込み入口を通し、表示専任の場所など禁止対象からの import を検出する。
