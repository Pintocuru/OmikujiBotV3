// src/editor/presets/surveys.ts
import { SurveyTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleScenario, message } from './helpers'
import type { PresetDefinition } from './types'

/** 開始で告知し、終了で結果を発表する */
const surveyAnnounce: PresetDefinition<'surveys'> = {
  id: 'surveyAnnounce',
  category: 'surveys',
  build: () => {
    const start = buildSimpleScenario('アンケート開始', [message('アンケート開始！「<<surveyTitle>>」')])
    const finish = buildSimpleScenario('アンケート結果', [
      message('「<<surveyTitle>>」の結果: <<surveyResult>>(<<surveyTotal>>票)'),
    ])
    return {
      assets: { scenarios: [...start.scenarios, ...finish.scenarios] },
      events: [
        {
          name: 'アンケート開始',
          destination: { kind: 'scenario', key: start.key },
          trigger: SurveyTriggerSchema.parse({ timing: 'start' }),
        },
        {
          name: 'アンケート終了',
          destination: { kind: 'scenario', key: finish.key },
          trigger: SurveyTriggerSchema.parse({ timing: 'finish' }),
        },
      ],
    }
  },
}

export const surveyPresets = [surveyAnnounce]
