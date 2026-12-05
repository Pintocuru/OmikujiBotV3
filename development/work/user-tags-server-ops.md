# ユーザー汎用タグ：サーバー側の操作（user-tags-server-ops）

総覧：`user-tags-overview.md`。前提：分割1（データ構造の変更）の後。

## 目的

gameScript がユーザーの現在の tags 全体を読み取らなくても、指定した key の値だけを安全に置き換えられるようにする。

## 共通更新 API の原則

ユーザー情報の更新入口は既存の `update-user-stats` に集約する。`title` 専用・`team` 専用・`score` 専用・`badges` 専用の API は追加しない。今回の tags 操作も同じ入口に追加する。

既存および関連項目の操作方針は次のとおり。

- `title`：既存の `set.title` で置き換える。
- `team`：既存の `set.team` で置き換える。`null` はチーム解除。
- `score`：`addScore` に符号付き数値を渡して加算する。負数は減算として扱う。直接設定用の `set.score`（前段の API 整理で削除）や別の減算操作は設けない。`0` は変化なし。
- `tags`：この分割で key 単位の置き換え操作を追加する。
- `badges`：`addBadges` / `removeBadges` だけを同じ API 内で維持し、配列ごとの置換（`set.badges`、前段の API 整理で削除）は設けない。

項目ごとの操作の違いは API 内の更新内容で表現し、呼び出し口を分散させない。

## やること

- 既存の `update-user-stats` に、指定した key の value を置き換える操作を1つ追加する。操作名・リクエスト形状は既存 API の命名規則（`set` / `addScore` / `addBadges` / `removeBadges`）に合わせて、**`setTag: { key, value }`**（1更新につき1組）とした。複数 key は、同じ userId の更新を配列に並べて送る（配列の順に適用）。
- 操作は `{ key, value }` の組を受け取る。value は文字列1つで、配列は受け付けない。
- 指定された key だけを更新し、他の key は変更しない。
- 同じ key に対する後続の登録は前の value を置き換える。追加・和集合・複数値管理は行わない。
- value が空文字 `''` の場合は、その key の value を空文字にする。key 自体は削除しない。
- key 自体を削除する操作は API に追加しない。key の削除は UsersConsole が tags 全体を set する手動編集で行う。
- 適用順序を既存の set / addScore / badges 操作との関係で定義し、実装コメントとテストで固定する。**`set` → `setTag` → `addScore` → `removeBadges` → `addBadges`**。`setTag` は `set` の後に適用するので、同じ更新に `set.tags` があっても、置き換え後の tags にその key だけを上書きする。
- 適用ロジックは badges の更新処理など既存の構成に合わせて実装し、必要な単体テストを追加する。
- key / value の長さなど入力検証の上限値を定め、不正な入力は badRequest にする。**key は 1〜50 文字（空白だけは不可、`__proto__` は不可）、value は 0〜200 文字**（`USER_TAG_KEY_MAX_LENGTH` / `USER_TAG_VALUE_MAX_LENGTH`、`UserStatsApi.ts`）。tags の key 数の上限は設けない。

## やらないこと

- 新しいエンドポイントの追加。
- tags の追加（add）・個別削除（remove）・key 削除の API 操作。
- 1つの key に複数値を持たせること。
- UsersConsole の手動編集方式の変更。Console は tags 全体を set してよい。

## 受け入れ条件

- 同じ key に異なる value を続けて送ると、後の value に置き換わる。
- ある key の置換が、他の key の値を変更しない。
- value に空文字を指定しても key 自体は残る。
- 配列や不正な入力は拒否され、保存データが不正な状態にならない。
- 複合リクエスト時の操作適用順序がテストで固定されている。
