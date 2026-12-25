// src/generator/scripts/EventProcess/toScenarioRunTarget.ts
import type { EventType } from '@/types/OmikujiData'
import type { ScenarioRunTarget } from './OmikujiProcessor'

/** 直接接続のイベントを、シナリオ実行の対象に変換する */
export const toScenarioRunTarget = ({ name, key, destination }: EventType): ScenarioRunTarget => ({
  name,
  key,
  scenarioKey: destination?.kind === 'scenario' ? destination.key : '',
  cooldownSeconds: destination?.kind === 'scenario' ? destination.cooldownSeconds : undefined,
})
