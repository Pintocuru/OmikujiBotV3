// src/common/UserStats/collectUserTagKeys.test.ts
import { describe, expect, it } from 'vitest'
import { collectUserTagKeys } from './collectUserTagKeys'

const tag = (queryString: string) => ({ kind: 'gameScript', scriptKey: 'UserTagRegister', queryString })

describe('collectUserTagKeys', () => {
  it('UserTagRegister の key を、重複なし・五十音順で集める', () => {
    const keys = collectUserTagKeys({
      a: { steps: { s1: tag('key=血液型&mode=fixed&value=A'), s2: tag('key=都道府県&mode=regex&pattern=x') } },
      b: { steps: { s3: tag('key=血液型&value=B'), s4: tag('key=%E6%8E%A8%E3%81%97') } },
    })
    expect(keys).toEqual(['血液型', '推し', '都道府県'])
  })

  it('UserTagRegister 以外のステップ・key が空のステップは無視する', () => {
    const keys = collectUserTagKeys({
      a: {
        steps: {
          s1: { kind: 'message' },
          s2: { kind: 'gameScript', scriptKey: 'DwarfBomb', queryString: 'key=無関係' },
          s3: tag('key=%20&value=1'),
          s4: tag(''),
        },
      },
    })
    expect(keys).toEqual([])
  })

  it('シナリオがなくても空配列', () => {
    expect(collectUserTagKeys({})).toEqual([])
  })
})
