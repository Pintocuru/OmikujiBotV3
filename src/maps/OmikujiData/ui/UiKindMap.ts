// src/maps/OmikujiData/ui/UiKindMap.ts
import type { KnownUiKind, UiKind } from '@/types/OmikujiData'
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

/**
 * 本体の既知 UI のアイコン(KnownUiKind の足し漏れは型エラーになる)。
 * 配布パッケージのエディターは各マニフェストで個別に登録するため、標準 UI のアイコンはここに静的に持つ
 */
const knownUiKindIcons = {
  characterStage: 'UserSquare',
  commentBubble: 'MessageSquare',
  gameRanking: 'Trophy',
  kujibikiPanel: 'Sparkles',
  userComment: 'MessagesSquare',
  cookieCounter: 'Hash',
  userBoard: 'Users',
} satisfies Record<KnownUiKind, LucideIconName>

/**
 * UI 種別のアイコン
 *
 * 他の Map と違い、実行時に登録が増える。ビルドによって UI を外せる(含めない)仕様のため、
 * 本体の既知 UI 以外(Product など)は definition.ts の icon が registerUiDefinitions で追加する。
 * 登録漏れは checkRegistration が検出する
 */
export const uiKindIcons: Partial<Record<UiKind, LucideIconName>> = { ...knownUiKindIcons }

export const registerUiKindIcons = (icons: Partial<Record<UiKind, LucideIconName>>) => Object.assign(uiKindIcons, icons)
