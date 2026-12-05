# AGENTS.md

## JsonMerge の非 i18n 化（分割1） — editor-i18n-language-split

- 状態: 進行中
- 開始日: 2026-12-06
- やったこと:
  - `main` の最新状態を確認し、作業ブランチ `editor-i18n-language-split` を作成した。
  - `JsonMerge` 配下の表示文言を日本語直書きへ変更した。
  - `JsonMergeMessages.ts` を削除し、apps index の export を除去した。
  - プレビュー件数表示のラベル（events / assets）を従来どおり維持するよう確認・修正した。
- 決めたこと:
  - `categories.jsonMerge.*` と共有マップ `mapText.characterEmotion.*.label` は変更しない。
  - `JsonMergeIconRemap.vue` は共有マップ文言を表示するため `useI18n` / `t` を維持する。
- 残っていること:
  - 変更後ファイルを再確認し、専用キー参照が残っていないことを検証する。
  - `npm run tsc` と `npm run test` は未実行（ユーザー側で実行）。
  - 最終状態を記録して作業ブランチへプッシュする。
- 詰まっている点: なし
