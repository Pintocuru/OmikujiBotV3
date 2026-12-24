// src/editor/presets/platformEvents.ts
import { PlatformEventsTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleMikuji, message } from './helpers'
import type { PresetDefinition } from './types'

const raidThanks: PresetDefinition<'platformEvents'> = {
  id: 'raidThanks',
  category: 'platformEvents',
  build: () => {
    const { key, mikuji, scenarios } = buildSimpleMikuji('レイドのお礼', [
      message('<<eventUser>>さん、レイドありがとう！'),
    ])
    return {
      assets: { mikuji: [mikuji], scenarios },
      events: [
        { name: 'レイドのお礼', mikujiKey: key, trigger: PlatformEventsTriggerSchema.parse({ kinds: ['raid'] }) },
      ],
    }
  },
}

export const platformEventsPresets = [raidThanks]
