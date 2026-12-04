# チーム設定のサーバー移行（得点・チームの記録 分割 1/4）

状態: 方針決定済み（未実装） / 2026-12-04
対象: OmikujiBotV3 本体
全体方針: `development/work/score-records-overview.md`
作業ブランチ案: `team-settings-server`
依存: なし（単独でマージできる）。分割 3「記録の保存」の前提になる。

## 目的

チーム名とチーム数を、UsersConsole を開くブラウザの localStorage からサーバー側の保存へ移す。別のブラウザ・別の PC で開いても同じチーム名になるようにし、サーバー側の処理（記録へのチーム名の埋め込み）がチーム名を読めるようにする。

## 現状（調査で確認済み）

- チーム名: `src/console/control/UsersConsole/composables/useTeamNames.ts` が localStorage キー `liveConsole.teamNames` に保存（色 → 名前の部分マップ。無い色は既定名）。編集は TeamNameDialog（UsersConsole 内）から行う。
- チーム数: `src/console/control/UsersConsole/composables/useTeamCount.ts` が localStorage キー `liveConsole.teamCount` に保存（既定 8）。
- チーム名・チーム数を使うのは UsersConsole だけである（generator や他画面は使っていない）。
- サーバー側のファイル保存の前例は `server/core/handlers/userStatsHandler.ts`（ロック＋メモリキャッシュ＋破損時バックアップ）と GameLog の1ファイル方式がある。

## 決まったこと

- チーム名とチーム数はサーバー側に保存する。UsersConsole はサーバーから読み、編集はサーバーへ書き戻す。
- 保存の置き場（新規ファイル／userStats ファイルへの相乗り等）は実装に委ねる。条件は次の2つ: (1) サーバー側の他処理（分割 3 の記録保存）が読めること、(2) UsersConsole 以外の将来の利用者が同じ保存を読めること。
- API は既存の作法（server/api/actions.ts への action 追加、ハンドラ、クライアント）に合わせる。

## 残っていること（実装側で決めてよいこと・確認点）

- 初期値の扱い: サーバーに保存が無い場合、従来の既定（8色・既定名）で始める。既存の localStorage の値があれば、それを初回の初期値として取り込むことが望ましい（移行で名前が消えたように見えないため）。取り込みは1回限りとし、以降はサーバーが正とする。
- localStorage 側の旧キーは、移行後に読み書きしない。削除までは求めない。
- チーム数の変更がチーム分け済みのユーザーに影響しないこと（従来どおり表示上の区分であり、Control の team 値は変えない）。

## 受け入れ条件

- [ ] UsersConsole のチーム名・チーム数がサーバーから読み込まれ、編集がサーバーへ保存される。
- [ ] 別のブラウザ（localStorage が空の状態）で開いても、保存済みのチーム名・チーム数が表示される。
- [ ] サーバーに保存が無い状態では従来の既定で動作し、localStorage に既存の値があれば初回の初期値として取り込まれる。
- [ ] サーバー側のコードからチーム名・チーム数を読み取る手段がある（分割 3 が利用できる形）。
- [ ] 既存方式に沿ったテストが追加され、関連する既存テストが通る。
