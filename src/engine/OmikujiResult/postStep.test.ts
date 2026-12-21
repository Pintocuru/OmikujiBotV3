// src/engine/OmikujiResult/postStep.test.ts
// message step が slots を変数として公開し、後続の投稿step(post)が参照できることの確認
import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'

const posted = vi.hoisted(() => [] as { kind: string; message?: string }[])

vi.mock('@/engine/PostOmikuji/PostOmikujiService', () => ({
  PostOmikujiService: class {
    post = async (steps: { kind: string; message?: string }[]) => {
      posted.push(...steps)
    }
  },
}))
vi.mock('@/common/sounds', () => ({ playSoundDelay: () => {} }))
vi.mock('@/generator/scripts/Notice/showNotice', () => ({
  describeError: (e: unknown) => String(e),
  showErrorNotice: () => {},
}))

import { OmikujiDataSchema, type ScenarioStepType } from '@/types/OmikujiData'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { PlaceholderVariable } from '@/engine/types/VariablePlaceholder'
import { OmikujiResultProcessor } from './OmikujiResultProcessor'

const preset = OmikujiDataSchema.parse(JSON.parse(readFileSync('server/presets/GouseiSuika.json', 'utf-8')))
const omiken = { userId: 'u9', userName: 'テスト', comment: 'おみくじ' } as OmikenCommentType

const run = async (steps: ScenarioStepType[]) => {
  posted.length = 0
  const processor = new OmikujiResultProcessor(preset, async () => null, new PlaceholderVariable())
  const { messages } = await processor.processTimeline(steps, { user: 'テスト', userId: 'u9' }, omiken, () => {})
  // 投稿は完了を待たない設計なので、マイクロタスクを流す
  await Promise.resolve()
  return messages
}

const messageStep = (uiKey: string, slots: Record<string, string>, message = ''): ScenarioStepType => ({
  kind: 'message',
  delaySeconds: 0,
  uiKey,
  slots,
  characterKey: 'omiken',
  iconKey: 'default',
  sound: '',
  soundPath: '',
  message,
})

const postStep = (message: string): ScenarioStepType => ({
  kind: 'post',
  delaySeconds: 0,
  characterKey: 'omiken',
  iconKey: 'default',
  sound: '',
  soundPath: '',
  message,
})

describe('slots の変数公開と投稿step', () => {
  it('UI表示stepの slots を、後続の投稿stepが参照できる', async () => {
    const messages = await run([
      messageStep('kujibikiPanel', { result: '大吉', detail: '良いことがある', score: '100' }),
      postStep('<<user>>さんは[[slot_result_<<userId>>]]。[[slot_detail_<<userId>>]]'),
    ])

    expect(messages.map((m) => m.uiKey)).toEqual(['kujibikiPanel'])
    // KujibikiPanel は bubble を使わない(slots のみの BotMessage)
    expect(messages[0].bubble).toBeUndefined()
    expect(messages[0].slots?.result).toBe('大吉')
    expect(posted.filter((s) => s.kind === 'post').map((s) => s.message)).toEqual(['テストさんは大吉。良いことがある'])
  })

  it('commentBubble の本文は変数として公開されない(slots を使わない例外)', async () => {
    await run([messageStep('commentBubble', {}, 'こんにちは'), postStep('再送: [[slot_message_<<userId>>]]')])

    expect(posted.filter((s) => s.kind === 'post').map((s) => s.message)).toEqual(['再送: [[slot_message_u9]]'])
  })

  it('空の slot は空文字で上書きされ、前の値が残らない', async () => {
    await run([
      messageStep('kujibikiPanel', { result: '大吉' }),
      messageStep('kujibikiPanel', { result: '' }),
      postStep('結果は[[slot_result_<<userId>>]]です'),
    ])

    expect(posted.filter((s) => s.kind === 'post').map((s) => s.message)).toEqual(['結果はです'])
  })
})
