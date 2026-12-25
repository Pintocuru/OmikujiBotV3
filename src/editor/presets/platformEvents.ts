// src/editor/presets/platformEvents.ts
import { PlatformEventsTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleScenario, message } from './helpers'
import type { PresetDefinition } from './types'

const raidThanks: PresetDefinition<'platformEvents'> = {
  id: 'raidThanks',
  category: 'platformEvents',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('レイドのお礼', [message('<<eventUser>>さん、レイドありがとう！')])
    return {
      assets: { scenarios },
      events: [
        {
          name: 'レイドのお礼',
          destination: { kind: 'scenario', key },
          trigger: PlatformEventsTriggerSchema.parse({ kinds: ['raid'] }),
        },
      ],
    }
  },
}

export const platformEventsPresets = [raidThanks]
