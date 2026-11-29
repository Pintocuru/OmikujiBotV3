// src/maps/OmikujiData/ui/UiKindMap.ts
import type { UiKind } from '@/types/OmikujiData'
import { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

/** UI 種別のアイコン。各 UI の definition.ts(registerUiDefinitions)が登録する */
export const uiKindIcons: Partial<Record<UiKind, LucideIconName>> = {}

export const registerUiKindIcons = (icons: Partial<Record<UiKind, LucideIconName>>) => Object.assign(uiKindIcons, icons)
