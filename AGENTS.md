# AGENTS.md

## JsonMerge の非 i18n 化（分割1） — editor-i18n-language-split

- 状態: 完了
- 開始日: 2026-12-06
- やったこと:
  - `main` の最新状態（`145bce968e9d7f6899e4f5a2cde24b94bafb7dd3`）をベースに、作業ブランチ `editor-i18n-language-split` を作成した。
  - `src/editor/apps/JsonMerge/` 内の JsonMerge 専用キー参照を日本語直書きへ変更した。
  - `JsonMergeSourceFileSelector.vue` のスコープ表示も日本語辞書の値に合わせて直書きへ変更した。
  - `useI18n` / `t` の不要な import・取得を除去した。
  - `JsonMergeIconRemap.vue` は共有マップ `mapText.characterEmotion.*.label` の表示に必要なため `useI18n` / `t` を維持した。
  - `src/i18n/editor/apps/JsonMergeMessages.ts` を削除し、`src/i18n/editor/apps/index.ts` の export を除去した。
  - 画面内の件数表示など、プレースホルダーを使っていた文言は同じ情報・表記になるようテンプレートリテラルへ置き換えた。
- 決めたこと:
  - `categories.jsonMerge.label` / `description` は変更しない。
  - 共有マップ文言は i18n のまま残す。
- 残っていること:
  - `npm run tsc` と `npm run test` は未実行。依頼者側で実行する。
- 詰まっている点: なし
