// src/common/DiceBear/getAvatarUrl.test.ts
import { describe, expect, it } from 'vitest'
import { getAvatarUrl } from './getAvatarUrl'

describe('getAvatarUrl', () => {
  it('同じキーなら、いつも同じ URL', () => {
    expect(getAvatarUrl('user-1')).toBe(getAvatarUrl('user-1'))
  })

  it('キーが違えば、種が変わる', () => {
    const seed = (url: string) => new URL(url).searchParams.get('seed')
    expect(seed(getAvatarUrl('user-1'))).not.toBe(seed(getAvatarUrl('user-2')))
  })

  it('キーそのもの (名前や ID) は URL に含めない', () => {
    const url = getAvatarUrl('UCabcdef-視聴者さん')
    expect(decodeURIComponent(url)).not.toContain('UCabcdef')
    expect(decodeURIComponent(url)).not.toContain('視聴者さん')
  })

  it('空のキーは、毎回同じ匿名アバター', () => {
    expect(getAvatarUrl()).toBe(getAvatarUrl(''))
    expect(getAvatarUrl('  ')).toBe(getAvatarUrl())
  })
})
