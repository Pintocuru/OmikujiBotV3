# AGENTS.md

## 作業ログ

- 2026-11-30: バージョンチェック機能(useVersionCheck)を削除。
  - 影響: src/editor/shell/useVersionCheck.ts を削除。TopBar.vue のバージョン表示は
    data.meta.generatorVersion の直接表示に変更(新バージョン通知バッジ・エラー表示は削除)。
  - src/editor/constants/versionCheck.ts から LATEST_RELEASE_API_URL と REPO_BASE を削除
    (LATEST_RELEASE_PAGE_URL は PackageSystemInfo.vue が使用中のため維持)。
  - 未使用 i18n キーを削除: appHeader.versionNotFound / versionFetchFailed / updateAvailable /
    openGithub、shell.topBar.versionNew / versionInfo。
  - 検証: lint/tsc 実行不可環境のため未実施。src 全文検索で useVersionCheck の参照 0 件を確認。
