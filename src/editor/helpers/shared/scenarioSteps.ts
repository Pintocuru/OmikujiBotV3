// src/editor/helpers/shared/scenarioSteps.ts
import type { ScenarioStepType, ScenarioType } from '@/types/OmikujiData'

/**
 * シナリオが持つ steps を配列で取得
 */
export const getScenarioSteps = (scenario: ScenarioType): ScenarioStepType[] => Object.values(scenario.steps)
