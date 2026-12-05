# ユーザー汎用タグ：前段の API 整理（user-tags-api-cleanup）

総覧：`user-tags-overview.md`。前提：なし。今回の一式の最初に行う。

## 目的

tags の作業に入る前に、ユーザー情報の更新入口を既存の `update-user-stats` へ寄せ、重複している操作と未使用の入口を減らす。API が多いことはメンテナンスの壁になりうるため、リリース前の今のうちに整理する。

## やること

- `set.score` を削除する。更新用の Patch から `score` を外し、得点の更新は符号付き `addScore` のみにする（負数は減算、`0` は変化なし）。
  - UsersConsole の得点直接入力は残し、入力された目標値と現在値の差分を `addScore` で送る形に置き換える。差分が `0` のときは送らない。
  - 同時更新が挟まると入力値ちょうどにはならない点は許容する。
- `set.badges` を削除する。更新用の Patch から `badges` を外し、バッジの更新は `addBadges` / `removeBadges` のみにする。Console の差分編集と自動付与の和集合を維持し、配列ごとの置換で同時付与を消す経路をなくす。
- `grantUserAwards` を削除する。本体・Product 両方で呼び出し箇所がないことを確認したうえで、`userStatsApi` のメソッドと Generator 側のラッパーを消す。称号・バッジの自動付与は共通 API（`set.title` / `addBadges`）を直接利用し、サーバー不在・通信失敗時の扱いは呼び出し側で持つ。
- Patch と Control の型・スキーマを分け直す。現在は Patch を土台に永続化用の Control を作っているため、`score` / `badges` を Patch から外しても保存形式には残るようにする。型の対応検査も新しい形に合わせる。
- 参照を現行方針に合わせる。コードコメントや規約文書で `grantUserAwards` を入口の例にしている箇所、`updateUserStats` を LiveConsole 専用と書いている古いコメントを更新する。
- 既存方式に沿ったテストを追加・追随させる。`addScore` の正負、得点直接入力の差分送信、バッジの追加・削除、`set.score` / `set.badges` が置換として適用されないことを確認する。

## やらないこと

- tags の型変更と key 単位の置換操作の追加。これは分割1・分割2で行う。
- `resetUserStats` の変更。LiveConsole の手動操作専用のままにする。
- チーム得点（`updateTeamScores`）の `set` の整理。今回の対象外とし、必要なら別件で扱う。
- 新しいエンドポイントや項目別 API の追加。

## 受け入れ条件

- 得点の更新経路が `addScore` のみになり、UsersConsole の直接入力が差分送信で動く。
- バッジの更新経路が `addBadges` / `removeBadges` のみになる。
- `grantUserAwards` の定義と、コード・現行文書からの参照が残っていない。
- 保存済みの `score` / `badges` が load で従来どおり読める。
- 関連テストが通る。
