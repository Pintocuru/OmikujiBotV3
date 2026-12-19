// src/common/JsonMerge/remaps.test.ts
import { describe, expect, it } from 'vitest'
import { applyRemaps, applyRemapsWithHits } from './remaps'
import { makeData } from './jsonMergeTestData'

const scenarioData = () =>
  makeData({
    assets: {
      scenarios: {
        s1: {
          key: 's1',
          steps: {
            s1a: { id: 's1a', kind: 'message', characterKey: 'old', iconKey: 'smile' },
            s1b: { id: 's1b', kind: 'message', characterKey: 'other', iconKey: 'smile' },
          },
        },
      },
    },
  })

const stepsOf = (data: ReturnType<typeof makeData>) =>
  Object.values((data.assets.scenarios.s1 as unknown as { steps: Record<string, Record<string, unknown>> }).steps)

describe('applyRemaps', () => {
  it('ルールが空なら、同じデータをそのまま返し、件数は 0', () => {
    const data = scenarioData()
    const result = applyRemapsWithHits(data, { characterMap: {}, iconRemaps: [] })
    expect(result.data).toBe(data)
    expect(result.hits).toEqual({ characters: 0, icons: 0 })
  })

  it('characterMap でキャラを置き換え、件数を数える', () => {
    const { data, hits } = applyRemapsWithHits(scenarioData(), { characterMap: { old: 'new' }, iconRemaps: [] })

    expect(stepsOf(data).map((s) => s.characterKey)).toEqual(['new', 'other'])
    expect(hits.characters).toBe(1)
  })

  it('iconRemaps は、書かれた順に連鎖して適用する (a→b, b→c なら a は c になる)', () => {
    const data = scenarioData()
    const result = applyRemaps(data, {
      characterMap: {},
      iconRemaps: [
        { fromKey: 'smile', toKey: 'happy' },
        { fromKey: 'happy', toKey: 'glad' },
      ],
    })

    expect(stepsOf(result).map((s) => s.iconKey)).toEqual(['glad', 'glad'])
  })

  it('元のデータは書き換えない', () => {
    const data = scenarioData()
    applyRemaps(data, { characterMap: { old: 'new' }, iconRemaps: [] })
    expect(stepsOf(data)[0].characterKey).toBe('old')
  })
})
