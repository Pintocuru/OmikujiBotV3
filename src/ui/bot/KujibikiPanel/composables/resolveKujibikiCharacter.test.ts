// src/ui/bot/KujibikiPanel/composables/resolveKujibikiCharacter.test.ts
import { describe, expect, it, vi } from 'vitest'
import { resolveKujibikiCharacter } from './resolveKujibikiCharacter'
import type { useCharacters } from '@/common/characters/useCharacters'

type CharacterResolver = Pick<
  ReturnType<typeof useCharacters>,
  'hasImage' | 'resolveEmotion' | 'iconSrc' | 'getCharacter'
>

const createResolver = (overrides: Partial<CharacterResolver> = {}): CharacterResolver => ({
  hasImage: vi.fn(() => true),
  resolveEmotion: vi.fn(() => 'smile'),
  iconSrc: vi.fn(() => ['icon-a.png', 'icon-b.png']),
  getCharacter: vi.fn(
    () =>
      ({
        image: {
          smile: { animation: { type: 'sway', durationSeconds: 2, loop: true } },
        },
      }) as unknown as ReturnType<CharacterResolver['getCharacter']>
  ),
  ...overrides,
})

describe('resolveKujibikiCharacter', () => {
  it('画像がないキャラクターでは null を返す', () => {
    const resolver = createResolver({ hasImage: vi.fn(() => false) })
    const result = resolveKujibikiCharacter({ characterKey: 'unknown', iconKey: 'default' }, resolver)
    expect(result).toBeNull()
    expect(resolver.resolveEmotion).not.toHaveBeenCalled()
  })

  it('表情の解決結果（layers / animation）が返る', () => {
    const resolver = createResolver()
    const result = resolveKujibikiCharacter({ characterKey: 'cat', iconKey: 'smile' }, resolver)
    expect(resolver.resolveEmotion).toHaveBeenCalledWith('cat', 'smile')
    expect(result).toEqual({
      key: 'cat',
      layers: ['icon-a.png', 'icon-b.png'],
      animation: { type: 'sway', durationSeconds: 2, loop: true },
    })
  })
})
