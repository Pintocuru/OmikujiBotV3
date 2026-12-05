# AGENTS.md

## console i18n 基盤・シェル・EventPads（分割1）／ブランチ: console-i18n

- 状態: 進行中（実装済み・patch 提出。ユーザー側の検証とプッシュ待ち）
- 開始日: 2026-12-05
- やったこと:
  - `src/i18n/console/{ja,en}/{common,shell,eventPads,gameLog}.ts` を作成し、`index.ts` で `messages` として組み立て
  - `src/i18n/consoleI18n.ts` を `messages`（複製して渡す）で初期化。`addConsoleMessages` の入力契約は変更なし
  - 呼び出し側のキーを新名前空間へ更新（App.vue / ConsoleHeader.vue / ServerStatus.vue / StatusNotice.vue / EventPads.vue / EventPads/definition.ts / ConsoleViewMap.ts）
  - `ConsoleMessages.ts` を削除
  - 日英キー一致テスト `src/i18n/console/index.test.ts` を追加（ja/en のキー構造・空文字・名前付きプレースホルダの一致）
- 決めたこと:
  - GameLog の画面名は `gameLog.label`（`ja/gameLog.ts` / `en/gameLog.ts`、`label` のみ）。分割4でこの2ファイルへ本文の文言を追記して拡張する。`shell.ts` には置かない
  - 上記に伴い `src/console/log/GameLog/definition.ts` の `labelKey` を `gameLog.label` に変更（依頼書の更新対象外だが、旧キー互換を残さず表示を保つため）
  - 後続分割は `usersConsole.ts` / `scoreRecords.ts` を ja/en 両方に追加し `index.ts` に登録（テストは変更不要）
- 残っていること: ユーザーによる `npm run tsc` / `npm test` の確認、`console-i18n` ブランチ作成とプッシュ
- 詰まっている点: なし

## UsersConsole i18n 移行（分割2）／ブランチ: console-i18n

- 状態: 進行中（辞書・呼び出し側の移行を実装済み。確認とプッシュ待ち）
- 開始日: 2026-12-05
- やったこと:
  - 最新の main（8f66435095e62d63a6f326ed884d8d161433dc6e）を起点に console-i18n を作り直した。旧ブランチの実装は参照・継承しない
  - 分割2の依頼書と main の UsersConsole 関連コードを確認
  - 日英 `usersConsole.ts` を追加し、`index.ts` に登録。`common.dialog.save/cancel/close` と `common.toolbar.autoRefresh/refresh` を追加
  - UsersConsole 本体・components と `ModalDialog.vue` の表示文言を `useI18n()` に移行
  - `UsersMessageMap.ts` を削除し、画面定義に `labelKey` を追加
- 決めたこと:
  - 依頼書の構造と対象範囲を優先し、分割3/4の対象には触れない
- 残っていること: 参照・置換漏れの確認、日英キー一致確認、テスト実行可否の確認、最終コミット・プッシュ
- 詰まっている点: なし
