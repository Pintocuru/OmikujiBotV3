# AGENTS.md

## JsonMerge の非 i18n 化（分割1） — editor-i18n-language-split

- 状態: 着手
- 開始日: 2026-12-06
- やったこと:
  - `main` の最新状態を確認し、作業ブランチ `editor-i18n-language-split` を作成した。
  - 対象の辞書ファイル、export index、JsonMergeSourceFileSelector.vue を確認した。
- 決めたこと:
  - 依頼書どおり、JsonMerge 専用キー参照のみ日本語直書きへ変更する。
  - `categories.jsonMerge.*` と共有マップ文言は変更しない。
- 残っていること:
  - JsonMerge 配下の `jsonMerge.*` 参照を .vue / .ts の両方で確認して置換する。
  - 専用辞書の削除と export の除去を行う。
  - npm run tsc / npm run test は実行せず、ユーザー側実行として報告する。
- 詰まっている点: なし
