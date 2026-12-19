// src/common/MockBot/usePreviewBotMessages.test.ts
import { describe, expect, it } from 'vitest'
import type { PreviewPreset } from './previewPresets'
import { nextPreviewMessageId, usePreviewBotMessages } from './usePreviewBotMessages'

const preset: PreviewPreset = { text: 'サンプル' }
const build = (p: PreviewPreset, seq: number) => [{ id: `unused-${seq}`, text: p.text }]

describe('usePreviewBotMessages', () => {
  it('nextPreviewMessageId は呼ぶたびに重複しない', () => {
    expect(nextPreviewMessageId()).not.toBe(nextPreviewMessageId())
  })

  it('next のたびに新しいIDで差し替わる', () => {
    const { current, next } = usePreviewBotMessages(build, { selectPreset: () => preset })
    next()
    const firstId = current.value[0].id
    next()
    expect(current.value[0].id).not.toBe(firstId)
    expect(current.value).toHaveLength(1)
  })

  it('add は積み上げ、max を超えると古い分を破棄する', () => {
    const { current, add } = usePreviewBotMessages(build, { selectPreset: () => preset, max: 2 })
    add()
    add()
    add()
    expect(current.value).toHaveLength(2)
    expect(current.value.at(-1)?.text).toBe('サンプル')
  })

  it('addPosition start は先頭に積む', () => {
    const { current, add } = usePreviewBotMessages(build, { selectPreset: () => preset, addPosition: 'start' })
    const firstId = (current.value[0] ?? { id: '' }).id
    add()
    expect(current.value[0].id).not.toBe(firstId)
    expect(current.value).toHaveLength(2)
  })

  it('clear で空になり、replay で新規IDで作り直す', () => {
    const { current, next, clear, replay } = usePreviewBotMessages(build, { selectPreset: () => preset })
    next()
    const beforeId = current.value[0].id
    clear()
    expect(current.value).toEqual([])
    replay()
    expect(current.value).toHaveLength(1)
    expect(current.value[0].id).not.toBe(beforeId)
  })

  it('seed で初期表示を作れる', () => {
    const { current } = usePreviewBotMessages(build, { selectPreset: () => preset, seed: () => build(preset, 0) })
    expect(current.value).toHaveLength(1)
    expect(current.value[0].id).not.toContain('unused')
  })

  it('issueIds false では build の結果の id を保持する', () => {
    const { current, next } = usePreviewBotMessages(build, { selectPreset: () => preset, issueIds: false })
    next()
    expect(current.value[0].id).toMatch(/^unused-/)
  })
})
