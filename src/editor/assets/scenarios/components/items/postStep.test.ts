// src/editor/assets/scenarios/components/items/postStep.test.ts
import { describe, expect, it } from 'vitest'
import type { ScenarioStepMessageType } from '@/types/OmikujiData'
import { canAddPostStep, createPostStepFromMessage, initialPostMessage } from './postStep'

const messageStep = (uiKey: string): ScenarioStepMessageType => ({
  kind: 'message',
  delaySeconds: 1.5,
  uiKey,
  slots: { result: '大吉' },
  characterKey: 'omiken',
  iconKey: 'default',
  sound: '',
  soundPath: '',
  post: false,
})

describe('投稿stepの生成', () => {
  it('KujibikiPanel の初期messageは score を除いた slot 参照を並べる', () => {
    expect(initialPostMessage('kujibikiPanel')).toBe(
      '[[slot_result_<<userId>>]] [[slot_detail_<<userId>>]] [[slot_subResult_<<userId>>]] [[slot_subDetail_<<userId>>]]'
    )
  })

  it('commentBubble には投稿stepを追加できない(表示と投稿が一体)', () => {
    expect(canAddPostStep(messageStep('commentBubble'))).toBe(false)
    expect(canAddPostStep(messageStep('kujibikiPanel'))).toBe(true)
  })

  it('初期messageを持つ投稿stepを作り、キャラクターと delay を引き継ぐ', () => {
    const created = createPostStepFromMessage(messageStep('kujibikiPanel'))
    expect(created.kind).toBe('post')
    expect(created.delaySeconds).toBe(1.5)
    expect(created.characterKey).toBe('omiken')
    expect(created.message).toContain('[[slot_result_<<userId>>]]')
  })
})
