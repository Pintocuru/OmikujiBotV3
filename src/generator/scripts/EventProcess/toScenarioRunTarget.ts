// src/generator/scripts/EventProcess/toScenarioRunTarget.ts
import type { EventType, OmikujiItemStepsType } from '@/types/OmikujiData'

/** シナリオの実行に必要な情報(みくじ箱のアイテム、または直接接続のイベント) */
export type ScenarioRunTarget = Pick<OmikujiItemStepsType, 'name' | 'key' | 'scenarioKey' | 'cooldownSeconds'>

/** 直接接続のイベントを、シナリオ実行の対象に変換する */
export const toScenarioRunTarget = ({ name, key, destination }: EventType): ScenarioRunTarget => ({
  name,
  key,
  scenarioKey: destination?.kind === 'scenario' ? destination.key : '',
  cooldownSeconds: destination?.kind === 'scenario' ? destination.cooldownSeconds : undefined,
})
