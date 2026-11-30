# i18n 対応・整理メモ

## 決定事項

- `src/i18n/common/` は、現時点でi18nを利用する場所がないため使用しない。今後も必要になるまでは追加しない。
- `src/i18n/console/` と `src/i18n/games/` は、現時点ではi18n未対応。必要になった段階で対応する。

## 残作業

- [ ] Console のi18n対応を行う。
- [ ] Games のi18n対応を行う。

## 今回の整理

- 未使用の `src/i18n/uiMessageRegistry.ts` を削除。
  - `registerUiMessages` / `getRegisteredUiMessages` / `UiMessageModules` はリポジトリ内で定義箇所以外の参照がないことを確認。
- `src/i18n/common/index.ts` を削除。
  - `common` は現時点でi18nを使用しない方針とする。
