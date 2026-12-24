// src/editor/presets/waitingList.ts
import { WaitingListTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleMikuji, message } from './helpers'
import type { PresetDefinition } from './types'

const turnNotice: PresetDefinition<'waitingList'> = {
  id: 'turnNotice',
  category: 'waitingList',
  build: () => {
    const { key, mikuji, scenarios } = buildSimpleMikuji('順番のお知らせ', [
      message('<<waitingName>>さん、順番です！(待ち<<waitingCount>>人)'),
    ])
    return {
      assets: { mikuji: [mikuji], scenarios },
      events: [
        { name: '順番のお知らせ', mikujiKey: key, trigger: WaitingListTriggerSchema.parse({ timings: ['turn'] }) },
      ],
    }
  },
}

export const waitingListPresets = [turnNotice]
