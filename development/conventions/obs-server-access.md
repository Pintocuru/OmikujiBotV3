# OBS 側のサーバーアクセス

OBS のブラウザソースで動く部分（Generator、`src/ui/`、`src/games/`）が、サーバーとどう関わるかの制約です。

## 前提

- OBS 側は、サーバー（わんコメプラグイン / 開発用 Express）がなくても動く。サーバーへの通信は、失敗しても表示を止めず、静かに無視する。
- OBS 側の状態は、UI が持てばよい。OBS をリロードすると消えてよい。

## 必須: リセットは、LiveConsole の手動操作だけ

- ユーザー情報のリセット（`resetUserStats`）は、全ユーザーに効く操作なので、行ってよいのは LiveConsole の手動操作だけ。
- UI・ゲームスクリプト・Generator から、`userStatsApi.resetUserStats` を呼ばない。
- 理由: 自動処理の誤作動や再送で全員の操作結果が消えると、配信中に復旧できない。個別の書き込み（次節）と違い、影響範囲が全体になる。
- 確認: `resetUserStats` と `updateUserStats` は同じ API オブジェクトのメソッドで、依存関係チェックでは区別できない。レビューで確認する。

## ユーザー情報の書き込み（update-user-stats）

- ユーザーの操作結果（得点・チーム・ピン留め・tags・称号・バッジなど）を変える `updateUserStats` は、LiveConsole の手動操作に加えて、Generator のエンジン／スクリプト層からも呼んでよい。用途の例: 称号の自動付与（`set.title`）、バッジの自動付与（`addBadges`）、tags の自動登録。
- 更新の入口は `update-user-stats` に一本化し、専用の付与 API は設けない。得点は符号付き `addScore` のみ、バッジは `addBadges` / `removeBadges` のみで、`set` で score / badges を置き換えることはできない。
- 操作は冪等なものを基本とする。称号・tags は set（上書き）、バッジはサーバー側の url + label による和集合（add）で処理し、OBS リロード等の再送でも結果が変わらないようにする。数値の累計の正はサーバーが持つ。Generator は累計値を保持・送信せず、付与の意図だけを送る。
- `addScore` だけは性質が違う: 二重加算を防ぐ仕組みがないため、OBS のリロードや再送で二重に加算されうる。このリスクは承知のうえで許容する（現時点で、Generator から得点を自動加算する使い方はない）。
- サーバーがない場合は書き込みは失敗する。呼び出し口で例外を捕捉し、Generator の表示・処理を止めない。
- 確認: 依存関係チェック（`ui-no-user-stats-api`）は、`src/ui` / `src/layout`（表示専任の場所）から `userStatsApi` を import するとエラーにする。`src/games` / `src/engine` と Generator 層は、書き込みの入口になるモジュールに限って import してよい。それ以外の場所から書き込みを呼んでいないことは、レビューで確認する（チェックの実装も、この形に合わせて見直す）。

## 原則: OBS 側が書くのは、記録（game-log）

- ゲームの結果を残したいときは、ゲームログ（`append-game-log` / `append-game-logs`）に書く。`log.id` で二重を防げるので、再送しても安全。
- ゲームログの `score` は、ランキング・集計用の記録で、ユーザーの得点とは別のもの。ログを書いても、ユーザーの得点は変わらない。
- 結果をユーザーの得点にしたいときは、基本は LiveConsole でログを見ながら、手動で加点する。Generator から `addScore` で自動加算することもできるが、二重加算の注意は「ユーザー情報の書き込み」の節のとおり。

### 用語

- 得点: ユーザーの得点（`update-user-stats`）。配信での得点計算に使う。LiveConsole の手動操作と、Generator からの自動書き込みで変わる。
- スコア・ポイント: ゲームログの記録（`GameLog` の `score`、集計の累計ポイント）。ランキング・集計用で、得点とは別のもの。LiveConsole の `GameLog` 画面では、この言葉を使う。

### 現在の例外

- LiverBingo(Product側。APIもProduct側が登録する)は、LiveConsole との同期のために、ビンゴのカードの写し（`save-bingo-snapshot`）を送り、LiveConsole の命令（`load-bingo-commands`）を取りに行く。表示の同期だけで、サーバーがなければ何もしない。

OBS 側が書き込むものを新しく増やすときは、この文書に書く。

関連: [UI](../architecture/UI.md)、[Console](../architecture/Console.md)、[Server](../architecture/Server.md)
