// src/common/buildValidation/collectRequirements.test.ts
import { describe, expect, it } from 'vitest'
import { DATA_VERSION } from '@/version'
import { canCollectRequirements, collectRequirements, collectRequirementsOfJson } from './collectRequirements'
import { findUnsupported } from './validateAgainstBuild'

describe('collectRequirements', () => {
  it('collects ui kinds from settings and message steps, layout, and gameScript keys', () => {
    const data = {
      ui: { layout: 'kujibikiPanel', settings: { characterStage: {}, gameRanking: {} } },
      assets: {
        scenarios: {
          a: {
            steps: {
              s1: { kind: 'message', uiKey: 'commentBubble' },
              s2: { kind: 'gameScript', scriptKey: 'GouseiSuika' },
            },
          },
          // 配列の steps でも、別の階層にあっても拾える
          b: { steps: [{ kind: 'message', uiKey: 'characterStage' }] },
        },
      },
    }

    expect(collectRequirements(data)).toEqual({
      ui: ['characterStage', 'gameRanking', 'commentBubble'],
      layouts: ['kujibikiPanel'],
      gameScripts: ['GouseiSuika'],
    })
  })

  it('ignores settings without a value and steps of other kinds', () => {
    const data = {
      ui: { layout: 'commentBubble', settings: { characterStage: undefined, gameRanking: null } },
      assets: { x: { kind: 'wait', uiKey: 'ignored', scriptKey: 'ignored' } },
    }

    expect(collectRequirements(data)).toEqual({ ui: [], layouts: ['commentBubble'], gameScripts: [] })
  })

  it('applies the same layout default as loading when ui.layout is missing', () => {
    expect(collectRequirements({}).layouts).toEqual(['commentBubble'])
    expect(collectRequirements({ ui: { settings: {} } }).layouts).toEqual(['commentBubble'])
  })

  it('does not throw on malformed input', () => {
    expect(() => collectRequirements(undefined)).not.toThrow()
    expect(() => collectRequirements({ ui: 'x', assets: 3 })).not.toThrow()
  })
})

describe('collectRequirementsOfJson', () => {
  const json = { ui: { layout: 'commentBubble', settings: {} }, assets: {} }

  it('returns requirements only for dataVersions it can read from raw JSON', () => {
    expect(collectRequirementsOfJson(json, DATA_VERSION)).toBeDefined()
    expect(canCollectRequirements(3.0000001007)).toBe(true)
  })

  it('returns undefined (not "no requirements") for older or newer versions', () => {
    expect(collectRequirementsOfJson(json, 2)).toBeUndefined()
    expect(collectRequirementsOfJson(json, 3.0000001006)).toBeUndefined()
    expect(collectRequirementsOfJson(json, DATA_VERSION + 1)).toBeUndefined()
  })
})

describe('findUnsupported', () => {
  it('returns nothing when the data uses no features', () => {
    expect(findUnsupported({ ui: [], layouts: [], gameScripts: [] })).toEqual([])
  })

  it('reports ui, layout and gameScript keys that are not registered', () => {
    expect(
      findUnsupported({ ui: ['__missingUi'], layouts: ['__missingLayout'], gameScripts: ['__missingScript'] })
    ).toEqual([
      { type: 'ui', key: '__missingUi' },
      { type: 'layout', key: '__missingLayout' },
      { type: 'gameScript', key: '__missingScript' },
    ])
  })
})
