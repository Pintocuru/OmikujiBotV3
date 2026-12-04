// src/console/control/UsersConsole/scripts/badgeDiff.test.ts
import { describe, expect, it } from 'vitest'
import { applyBadgeDiff, diffBadges } from './badgeDiff'

const a = { url: 'a', label: 'A' }
const b = { url: 'b', label: 'B' }
const c = { url: 'c', label: 'C' }

describe('diffBadges', () => {
  it('追加と削除を、url + label で比べて求める', () => {
    expect(diffBadges([a, b], [b, c])).toEqual({ added: [c], removed: [a] })
    expect(diffBadges([a], [a])).toEqual({ added: [], removed: [] })
    // 同じ画像でも、名前を変えたら「削除 + 追加」
    expect(diffBadges([a], [{ url: 'a', label: 'A2' }])).toEqual({
      added: [{ url: 'a', label: 'A2' }],
      removed: [a],
    })
  })
})

describe('applyBadgeDiff', () => {
  it('現在のバッジに差分を適用する (編集中に増えたバッジは残る)', () => {
    expect(applyBadgeDiff([a, b, c], { added: [], removed: [a] })).toEqual([b, c])
    expect(applyBadgeDiff([b], { added: [a, b], removed: [] })).toEqual([b, a])
  })
})
