// src/editor/presets/setList.ts
import { SetListTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleMikuji, message } from './helpers'
import type { PresetDefinition } from './types'

const requestThanks: PresetDefinition<'setList'> = {
  id: 'requestThanks',
  category: 'setList',
  build: () => {
    const { key, mikuji, scenarios } = buildSimpleMikuji('リクエストのお礼', [
      message('<<setListName>>さん、「<<setListTitle>>」のリクエストありがとう！'),
    ])
    return {
      assets: { mikuji: [mikuji], scenarios },
      events: [
        { name: 'リクエストのお礼', mikujiKey: key, trigger: SetListTriggerSchema.parse({ timings: ['request'] }) },
      ],
    }
  },
}

export const setListPresets = [requestThanks]
