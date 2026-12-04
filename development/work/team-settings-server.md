# チーム設定のサーバー移行（得点・チームの記録 分割 1/4）

状態: 実装済み（型チェック・動作確認待ち） / 2026-12-04
対象: OmikujiBotV3 本体
全体方針: `development/work/score-records-overview.md`
作業ブランチ: `team-settings-server`
依存: なし（単独でマージできる）。分割 3「記録の保存」の前提になる。

## 目的

チーム名とチーム数を UsersConsole を開くブラウザの localStorage からサーバー側の保存へ移す。別のブラウザ・別の PC で開いても同じチーム設定を使えるようにし、サーバー側の処理（記録へのチーム名の埋め込み）からも参照できるようにする。

## 現状（調査で確認済み）

- チーム名: `useTeamNames.ts` が localStorage キー `liveConsole.teamNames` に保存していた。
- チーム数: `useTeamCount.ts` が localStorage キー `liveConsole.teamCount` に保存していた。
- チーム名・チーム数を使うのは UsersConsole だけ。
- サーバー側には JSON ファイルを読み書きする `fileSystemService` と、同時更新を直列化する `withLock` がある。

## 決定事項

- チーム名・チーム数は `userStats` から独立した設定として保存する。
- 専用 API を追加する（GET `load-team-settings` / POST `save-team-settings`）。
- 保存先は `server/data/teamSettings.json`。
- localStorage からの引き継ぎは行わない。旧キーは読み書きせず、移行後も削除処理は設けない。
- サーバーに保存がない場合は、チーム数 8・チーム名は既定名を使用する。
- サーバー側の他処理からは `getTeamSettings()` で参照できるようにする。
- チーム数の変更は表示上の区分だけに影響し、ユーザーに割り当て済みのチーム値は変更しない。

## 実装内容

- [x] 共有 API スキーマと API アクションを追加
- [x] `teamSettingsHandler` と `teamSettingsService` を追加
- [x] `server/data/teamSettings.json` への保存・読み込みを実装
- [x] UsersConsole をサーバー設定に切り替え
- [x] localStorage 用 composable を廃止
- [x] Handler のテストを追加
- [ ] 型チェック・テストの実行確認
- [ ] 別ブラウザ相当の初期状態での動作確認

## 受け入れ条件

- [x] UsersConsole のチーム名・チーム数がサーバーから読み込まれ、編集がサーバーへ保存される。
- [x] 別のブラウザ（localStorage が空の状態）でもサーバー保存済みの設定を利用できる構成。
- [x] サーバーに保存がない状態では従来の既定値で動作する。
- [x] サーバー側のコードから `getTeamSettings()` でチーム名・チーム数を読み取れる。
- [x] 既存方式に沿った Handler テストを追加。
- [ ] 型チェック・関連テストが通ることを確認。
