// src/editor/presets/setList.ts
import { SetListTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleScenario, message } from './helpers'
import type { PresetDefinition } from './types'

const requestThanks: PresetDefinition<'setList'> = {
  id: 'requestThanks',
  category: 'setList',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('リクエストのお礼', [
      message('<<setListName>>さん、「<<setListTitle>>」のリクエストありがとう！'),
    ])
    return {
      assets: { scenarios },
      events: [
        {
          name: 'リクエストのお礼',
          destination: { kind: 'scenario', key },
          trigger: SetListTriggerSchema.parse({ timings: ['request'] }),
        },
      ],
    }
  },
}

export const setListPresets = [requestThanks]
