// src/editor/presets/services.ts
import { ServiceTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleScenario, message } from './helpers'
import type { PresetDefinition } from './types'

/** 高評価が過去最大を更新するたびにお知らせ */
const upVotePeak: PresetDefinition<'services'> = {
  id: 'upVotePeak',
  category: 'services',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('高評価 過去最大', [
      message('高評価が過去最大になりました！(<<upVote>>)'),
    ])
    return {
      assets: { scenarios },
      events: [
        {
          name: '高評価 過去最大',
          destination: { kind: 'scenario', key },
          trigger: ServiceTriggerSchema.parse({ condition: 'upVote', upVote: { comparison: 'greaterThanPeak' } }),
        },
      ],
    }
  },
}

/** 同時接続数が10の倍数を超えるたびに祝福 */
const viewerEvery10: PresetDefinition<'services'> = {
  id: 'viewerEvery10',
  category: 'services',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('同時接続 10ごと', [
      message('同時接続数が <<viewer>> 人に！ありがとうございます！'),
    ])
    return {
      assets: { scenarios },
      events: [
        {
          name: '同時接続 10ごと',
          destination: { kind: 'scenario', key },
          trigger: ServiceTriggerSchema.parse({ condition: 'viewer', viewer: { comparison: 'loop', value: 10 } }),
        },
      ],
    }
  },
}

/** フォロワーが増えたらお礼 */
const followerUp: PresetDefinition<'services'> = {
  id: 'followerUp',
  category: 'services',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('フォロー感謝', [
      message('フォローありがとうございます！(<<follower>>人)'),
    ])
    return {
      assets: { scenarios },
      events: [
        {
          name: 'フォロー感謝',
          destination: { kind: 'scenario', key },
          trigger: ServiceTriggerSchema.parse({ condition: 'follower', follower: true }),
        },
      ],
    }
  },
}

export const servicePresets = [upVotePeak, viewerEvery10, followerUp]
