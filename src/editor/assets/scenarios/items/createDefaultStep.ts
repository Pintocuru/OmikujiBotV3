// src/editor/assets/scenarios/items/createDefaultStep.ts
import type { ScenarioStepKind, ScenarioStepType } from '@/types/OmikujiData'

// characterKey: message / gameScript の初期キャラ(新規ステップ追加と同じく、先頭のキャラクターを渡す)
export const createDefaultStep = (
  kind: ScenarioStepKind,
  delaySeconds: number,
  characterKey = ''
): ScenarioStepType => {
  switch (kind) {
    case 'message':
      return {
        kind,
        delaySeconds,
        uiKey: 'commentBubble',
        slots: {},
        characterKey,
        iconKey: 'default',
        sound: '',
        soundPath: '',
        message: '',
      } satisfies Extract<ScenarioStepType, { kind: 'message' }>
    case 'sound':
      return { kind, delaySeconds, sound: '', soundPath: '' } satisfies Extract<ScenarioStepType, { kind: 'sound' }>
    case 'wordParty':
      return { kind, delaySeconds, wordPartyId: '', repeat: 1 } satisfies Extract<
        ScenarioStepType,
        { kind: 'wordParty' }
      >
    case 'variable':
      return { kind, delaySeconds, message: '' } satisfies Extract<ScenarioStepType, { kind: 'variable' }>
    case 'gameScript':
      return {
        kind,
        delaySeconds,
        scriptKey: '',
        characterKey,
        queryString: '',
      } satisfies Extract<ScenarioStepType, { kind: 'gameScript' }>
    case 'scenarioCall':
      return { kind, delaySeconds, callKeys: [] } satisfies Extract<ScenarioStepType, { kind: 'scenarioCall' }>
  }
}
