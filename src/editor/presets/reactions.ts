// src/editor/presets/reactions.ts
import { ReactionTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleScenario, message } from './helpers'
import type { PresetDefinition } from './types'

/** 直近で大きく盛り上がったときに伝える */
const reactionSurge: PresetDefinition<'reactions'> = {
  id: 'reactionSurge',
  category: 'reactions',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('盛り上がってる', [message('盛り上がってる～')])
    return {
      assets: { scenarios },
      events: [
        {
          name: 'リアクション盛り上がり',
          destination: { kind: 'scenario', key },
          trigger: ReactionTriggerSchema.parse({ comparison: 'windowReach', value: 50, windowSeconds: 10 }),
        },
      ],
    }
  },
}

/** ハートが盛り上がったらお礼 */
const heartSurge: PresetDefinition<'reactions'> = {
  id: 'heartSurge',
  category: 'reactions',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('ハートありがとう', [message('ハートありがとう！')])
    return {
      assets: { scenarios },
      events: [
        {
          name: 'ハート盛り上がり',
          destination: { kind: 'scenario', key },
          trigger: ReactionTriggerSchema.parse({
            reactions: ['heart'],
            comparison: 'windowReach',
            value: 30,
            windowSeconds: 10,
          }),
        },
      ],
    }
  },
}

export const reactionPresets = [reactionSurge, heartSurge]
