// tools/i18nUsage/passThroughWrappers.ts
/** 翻訳キーを受け取って渡すだけの部品 (内部の動的な t() は数えない) */
export const passThroughWrappers = new Set([
  'src/editor/parts/SettingItem.vue',
  'src/editor/parts/SectionCard.vue',
  'src/editor/parts/SubSectionHeader.vue',
  'src/editor/helpers/useTestPost.ts',
  'src/editor/ui/conditions/LayoutEditor.vue',
  'src/editor/shell/IssuesBadge.vue',
  'src/manager/components/ManagerFileItem.vue',
  'src/common/buildValidation/DataMismatchNotice.vue',
  // i18nBase(key) は受け取った i18nBaseOf(key) をそのまま返す中継点。
  'src/editor/parts/IconRadioGroup.vue',
  // action から翻訳キーを組み立てる中継点。呼び出し側の action 属性を検出する。
  'src/editor/parts/IconButton.vue',
])
