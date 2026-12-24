// src/common/JsonMerge/jsonMergeTestData.ts
// JsonMerge のテスト用データ (必要な項目だけを持つ、最小の OmikujiData)
import type { OmikujiDataType } from '@/types/OmikujiData'

type Loose = Record<string, unknown>

export const makeData = (
  overrides: { events?: Loose; assets?: Loose; [key: string]: unknown } = {}
): OmikujiDataType => {
  const { events, assets, ...rest } = overrides
  return {
    jsonMerge: [],
    ...rest,
    events: {
      comments: [],
      timers: [],
      services: [],
      reactions: [],
      surveys: [],
      platformEvents: [],
      waitingList: [],
      setList: [],
      spreadsheets: [],
      pads: [],
      ...events,
    },
    assets: { mikuji: {}, scenarios: {}, placeholders: {}, characters: {}, ...assets },
  } as unknown as OmikujiDataType
}

export const eventItem = (key: string, extra: Loose = {}) => ({ key, order: 0, ...extra })
