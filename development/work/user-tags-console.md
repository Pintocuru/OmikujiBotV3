# ユーザー汎用タグ：UsersConsole の表示・手動編集（user-tags-console）

総覧：`user-tags-overview.md`。前提：分割1（データ構造の変更）の後。

## 目的

UsersConsole で tags を確認・訂正できるようにする。自動登録が主経路であり、Console は誤登録の修正や不要な key の整理に使う。

## 他のユーザー情報との更新経路

UsersConsole からの `title`・`team`・`score`・`tags`・`badges` の更新も、既存の `updateUserStats`／`update-user-stats` に集約する。項目ごとの専用 API は追加しない。

- `title` と `team` は `set` で置き換える。
- `score` は符号付き数値の加算で扱う（負数は減算）。得点の直接入力は前段の API 整理で、現在値との差分を加算として送る形に置き換える。
- `tags` の手動編集は、key の追加・削除を含む編集後の `Record<string,string>` 全体を `set` する。
- `badges` は付与・削除操作（`addBadges` / `removeBadges`）だけを使い、配列ごとの置換は使わない。

この分割の Console 改修対象は tags の表示・手動編集であり、得点直接入力の置き換えは前段の API 整理で行う。

## やること

- ユーザー一覧／詳細に、そのユーザーの tags を key/value の組として表示する。
- 手動編集で value を変更・空文字にできる。
- key 自体の追加・削除は UsersConsole で行えるようにする。key 削除は Console のみで可能とする。
- 保存は既存の `updateUserStats` の set を使い、編集後の `Record<string,string>` 全体を送る。
- management リセットで tags が消える現行の扱いを維持し、UI 上でもその扱いが分かるようにする。

## やらないこと

- 都道府県別人数などの集計表示。集計は配信画面側の仕事とする。
- key の候補一覧や入力補助などの作り込み。必要性が確認されてから別件で扱う。
- 1つの key に複数値を持たせること。

## 受け入れ条件

- 自動登録された tags が key/value 形式で表示される。
- value を訂正・空文字にでき、key 自体を削除できる。
- 手動編集の保存後に再読み込みしても編集結果が表示される。
- tags が空のユーザーでは、表示・編集欄が邪魔にならない（既存の空表示の扱いに倣う）。
