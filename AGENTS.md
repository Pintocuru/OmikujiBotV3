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
- 詰まっている点: ローカルのテスト・型チェックは未実行（依頼者側で実施）

## UsersConsole i18n 移行（分割2）／ブランチ: console-i18n

- 状態: 完了（実装・ブランチ反映済み。ローカル検証は依頼者側）
- 開始日: 2026-12-05
- やったこと:
  - 最新の main（8f66435095e62d63a6f326ed884d8d161433dc6e）を起点に console-i18n を作り直した。旧ブランチの実装は参照・継承しない
  - 分割2の依頼書と main の UsersConsole 関連コードを確認
  - 日英 `usersConsole.ts` を追加し、`index.ts` に登録。`common.dialog.save/cancel/close` と `common.toolbar.autoRefresh/refresh` を追加
  - UsersConsole 本体・components と `ModalDialog.vue` の表示文言を `useI18n()` に移行
  - `UsersMessageMap.ts` を削除し、画面定義に `labelKey` を追加
  - `ModalDialog.vue` の閉じるラベルも `common.dialog.close` に移行。保存・キャンセルも `common.dialog.*` に統一
  - 旧 `usersMessages` / `dialogMessages` の参照が対象ファイルに残っていないことを確認
  - 日英辞書の構造と名前付きプレースホルダが一致することを確認（既存の `index.test.ts` が対象辞書を含む `messages` を検査）
- 決めたこと:
  - 依頼書の構造と対象範囲を優先し、分割3/4の対象には触れない
- 残っていること: `npm test` / `npm run tsc` の実行（GitHub連携上では実行できないため、依頼者側で確認）
- 詰まっている点: なし

## ScoreRecords と共通部品の i18n 移行（分割3）／ブランチ: console-i18n

- 状態: 進行中
- 開始日: 2026-12-06
- 追加確認: `scoreRecordsMessages` / `scoreRecordFieldsMessages` / `dialogMessages` および3つの MessageMap 名のコード検索は、console-i18n ブランチで全て0件
- やったこと:
  - 分割2を含む `console-i18n` ブランチの現行コードと、ScoreRecords / 共通入力欄の MessageMap を確認
  - 対象ディレクトリと既存辞書・日英キー一致テストを確認
  - 日英 `scoreRecords.ts` を作成し、`index.ts` に登録
  - `common.scoreRecordFields.*` と `common.toolbar.error/updatedAt` を日英辞書へ追加（autoRefresh / refresh は既存キーを再利用）
  - ScoreRecords 画面・各コンポーネント、ScoreRecordFields、ScoreRecordsToolbar を `useI18n()` / `t()` に移行
  - ScoreRecords の画面定義に `labelKey` を追加
- 決めたこと:
  - 分割2の変更を維持して同じブランチへ積む
  - 記録入力欄は UsersConsole と ScoreRecords の両方で使う `common.scoreRecordFields.*` に移す
  - 自動更新・更新は既存の `common.toolbar.*` を再利用し、エラー・更新時刻のみ追加
- 残っていること: 日英キー一致テスト・差分の最終確認、ブランチ更新
- 詰まっている点: ローカルのテスト・型チェックは GitHub 連携上で実行できないため未実行（依頼者側で実施）
- 詰まっている点: なし


## GameLog と残りのシェル文言の i18n 移行（分割4）／ブランチ: console-i18n

- 状態: 完了（実装・ブランチ反映済み。ローカル検証は依頼者側）
- 開始日: 2026-12-06
- やったこと:
  - 分割3までを含む `console-i18n` の現行コードと GameLog / シェル関連コードを確認
  - 日英 `gameLog.ts` を拡張し、GameLog の表示文言を辞書へ移行
  - GameLog の画面名は既存の `gameLog.label` を使用。ツールバーのエラー・更新時刻・自動更新・更新は `common.toolbar.*` を再利用
  - GameLog の開発専用モック記録追加ボタン・エラー表示は日本語のまま維持
  - `shell.*` にウィンドウ起動失敗通知、サーバー種別、サーバー切替失敗通知を追加
  - `useConsoleNavigation` のページタイトルを locale に追随させ、別ウィンドウでは画面の `labelKey`、通常時は `shell.title` を使用
  - ConsoleHeader の現在言語名も `shell.header.currentLanguage` へ移行
  - `useConsoleTheme` の未使用 `themeTitle`（日本語直書き）を削除。ヘッダーは既存の `shell.header.themeToLight/themeToDark` を使用
  - Console の Vue ファイルと composables を確認し、表示文言の日本語直書きは GameLog の開発専用モック UI のみであることを確認。コメント内の日本語は対象外
  - Console 内の MessageMap は開発専用の `UsersDevMessageMap` のみ残存。通常画面用 MessageMap は分割2・3で削除済み
- 決めたこと:
  - GameLog の通常表示文言は `gameLog.*`、共有ツールバー文言は `common.toolbar.*` に集約
  - シェルの通知・サーバー表示名は既存の `shell.*` に集約
  - 言語切替ボタンは現在の言語名（日本語 / English）を表示するため、`shell.header.currentLanguage` を使用
  - 開発専用文言・API エラー文・数値／日時の整形方式は変更しない
- 残っていること:
  - `npm test` / `npm run tsc` の実行結果確認（依頼者側）
- 詰まっている点: GitHub 連携上ではローカルのテスト・型チェックを実行できないため未実行
