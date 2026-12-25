// src/editor/assets/scenarios/components/items/createDefaultStep.ts
import { getUiMessageSpec } from '@/types/generator'
import type { ScenarioStepKind, ScenarioStepType } from '@/types/OmikujiData'

// characterKey: message / post の初期キャラ(新規ステップ追加と同じく、先頭のキャラクターを渡す)
// uiKey: message の表示先 UI(レイアウトで使える UI の既定を渡す。useLayoutUiKinds の defaultUiKind)
export const createDefaultStep = (
  kind: ScenarioStepKind,
  delaySeconds: number,
  characterKey = '',
  uiKey = 'commentBubble'
): ScenarioStepType => {
  switch (kind) {
    case 'message':
      return {
        kind,
        delaySeconds,
        uiKey,
        slots: {},
        characterKey,
        iconKey: 'default',
        sound: '',
        soundPath: '',
        post: getUiMessageSpec(uiKey)?.postByDefault ?? false,
      } satisfies Extract<ScenarioStepType, { kind: 'message' }>
    case 'post':
      return {
        kind,
        delaySeconds,
        characterKey,
        iconKey: 'default',
        sound: '',
        soundPath: '',
        message: '',
      } satisfies Extract<ScenarioStepType, { kind: 'post' }>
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
        queryString: '',
      } satisfies Extract<ScenarioStepType, { kind: 'gameScript' }>
    case 'scenarioCall':
      return { kind, delaySeconds, callKeys: [] } satisfies Extract<ScenarioStepType, { kind: 'scenarioCall' }>
  }
}
