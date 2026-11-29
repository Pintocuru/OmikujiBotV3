// src/maps/OmikujiData/ui/UiKindMap.ts
import type { KnownUiKind, UiKind } from '@/types/OmikujiData'
import { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

/**
 * 本体の既知 UI のアイコン(KnownUiKind の足し漏れは型エラーになる)。
 * 配布パッケージのエディターは registerAll を通らないので、定義の登録に頼らず、ここに静的に持つ
 */
const knownUiKindIcons = {
  characterStage: 'UserSquare',
  commentBubble: 'MessageSquare',
  gameRanking: 'Trophy',
  kujibikiPanel: 'Sparkles',
} satisfies Record<KnownUiKind, LucideIconName>

/** UI 種別のアイコン。本体以外の UI(Product など)は、definition.ts の icon が registerUiDefinitions で追加する */
export const uiKindIcons: Partial<Record<UiKind, LucideIconName>> = { ...knownUiKindIcons }

export const registerUiKindIcons = (icons: Partial<Record<UiKind, LucideIconName>>) => Object.assign(uiKindIcons, icons)
