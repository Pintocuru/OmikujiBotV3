// src/i18n/editor/ja/category/NavigationSidebarMessagesMap.ts
// 既存の navigationSidebarMessages 参照との互換性を維持する統合 export。
import { navigationSidebarNavigationMessages } from './NavigationSidebarNavigationMessages'
import { navigationSidebarPresetsMessages } from './NavigationSidebarPresetsMessages'
import { navigationSidebarCategoriesMessages } from './NavigationSidebarCategoriesMessages'

export const navigationSidebarMessages = {
  ...navigationSidebarNavigationMessages,
  ...navigationSidebarPresetsMessages,
  ...navigationSidebarCategoriesMessages,
} as const
