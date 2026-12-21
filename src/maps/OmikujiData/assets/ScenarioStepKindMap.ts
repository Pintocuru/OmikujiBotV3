// src/maps/OmikujiData/assets/ScenarioStepKindMap.ts
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
import type { ScenarioStepKind } from '@/types/OmikujiData'

/**
 * シナリオステップのアイコンマップ
 */
export const scenarioStepKindIcons: Record<ScenarioStepKind, LucideIconName> = {
  message: 'MessageSquare',
  post: 'Megaphone',
  sound: 'Volume2',
  wordParty: 'PartyPopper',
  variable: 'Brackets',
  gameScript: 'Gamepad2',
  scenarioCall: 'FilePen',
}
