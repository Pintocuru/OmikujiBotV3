// src/engine/OmikujiResult/gameRankingScenario.test.ts
// プリセットの「gameScript → gameRanking 宛て message step」が、実エンジンでランキングの値になることの確認
import { afterEach, describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'node:fs'
const notices = vi.hoisted(() => [] as string[])

// 投稿(わんコメ)・効果音は、このテストの対象外
vi.mock('@/engine/PostOmikuji/PostOmikujiService', () => ({
  PostOmikujiService: class {
    post = async () => {}
  },
}))
vi.mock('@/common/sounds', () => ({ playSoundDelay: () => {} }))
vi.mock('@/generator/scripts/Notice/showNotice', () => ({
  describeError: (e: unknown) => String(e),
  showErrorNotice: (m: string) => {
    notices.push(m)
  },
}))

import { OmikujiDataSchema } from '@/types/OmikujiData'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { toRankingEntry } from '@/types/generator'
import type { BotMessageType } from '@/types/generator'
import { PlaceholderVariable } from '@/engine/types/VariablePlaceholder'
import { OmikujiResultProcessor } from './OmikujiResultProcessor'
import gouseiSuika from '@/games/scripts/game/GouseiSuika/execute'

const preset = OmikujiDataSchema.parse(JSON.parse(readFileSync('server/presets/GouseiSuika.json', 'utf-8')))
const omiken = { userId: 'u9', userName: 'テスト', comment: 'スイカ' } as OmikenCommentType

const run = async (scenarioKey: string, withComment: boolean, defaults: Record<string, string> = {}) => {
  const processor = new OmikujiResultProcessor(
    preset,
    async (step, o) => gouseiSuika.run(step.queryString, step.characterKey, o, { locale: 'ja' }),
    new PlaceholderVariable()
  )
  const steps = Object.values(preset.assets.scenarios[scenarioKey].steps)
  const deferred: BotMessageType[] = []
  const placeholders = withComment ? { user: 'テスト', userId: 'u9' } : defaults
  const first = await processor.processTimeline(steps, placeholders, withComment ? omiken : undefined, (m) =>
    deferred.push(...m)
  )
  await vi.advanceTimersByTimeAsync(5000)
  return { immediate: first.messages, deferred }
}

describe('プリセット GouseiSuika の gameRanking', () => {
  afterEach(() => vi.useRealTimers())

  it.each([
    ['GouseiSuika_aa1ece5f-6985-4900-a2a4-e6b92f66a41f', 'スイカ'],
    ['GouseiSuikaPumpkin_aa1ece5f-6985-4900-a2a4-e6b92f66a41f', 'カボチャ'],
    ['GouseiSuikaWhale_aa1ece5f-6985-4900-a2a4-e6b92f66a41f', 'クジラ'],
  ])('%s: コメントありで、ランキングの値が従来と同じになる', async (key, symbol) => {
    vi.useFakeTimers()
    const { immediate, deferred } = await run(key, true)
    // GameScript は直接ランキングを出さない。即時分に gameRanking が無ければ、二重表示にならない
    expect(immediate.map(toRankingEntry).filter((e) => e !== null)).toHaveLength(0)
    const rankings = deferred.map(toRankingEntry).filter((e) => e !== null)
    expect(rankings).toHaveLength(1)
    const [entry] = rankings
    expect(entry.slots.gameKey).toBe('GouseiSuika')
    expect(entry.slots.symbol).toBe(symbol)
    expect(entry.slots.listName).toBe('') // 空 → UI は user.userName を使う
    expect(entry.slots.scoreText).toBe(String(entry.slots.score))
    expect(Number.isFinite(entry.slots.score)).toBe(true)
    expect(entry.user.userId).toBe('u9')
    expect(entry.user.userName).toBe('テスト')
    // 従来は 3.5 秒 (generator.basicDelaySeconds は、この delaySeconds に足される)
    // step は (3.5 - basicDelaySeconds) 秒後に実行され、出力の遅れは basicDelaySeconds なので、合計で 3.5 秒
    const step = Object.values(preset.assets.scenarios[key].steps).find(
      (st) => st.kind === 'message' && st.uiKey === 'gameRanking'
    )
    expect(step?.delaySeconds).toBe(3.5 - preset.settings.generator.basicDelaySeconds)
    const delayed = deferred.find((m) => m.uiKey === 'gameRanking')
    expect(delayed?.delaySeconds).toBe(preset.settings.generator.basicDelaySeconds)
  })

  it.each([
    ['GouseiSuika_aa1ece5f-6985-4900-a2a4-e6b92f66a41f', 'スイカ'],
    ['GouseiSuikaPumpkin_aa1ece5f-6985-4900-a2a4-e6b92f66a41f', 'カボチャ'],
    ['GouseiSuikaWhale_aa1ece5f-6985-4900-a2a4-e6b92f66a41f', 'クジラ'],
  ])('%s: 本文はシナリオの commentBubble 宛て message step で、従来と同じ内容・キャラ・遅延で出る', async (key) => {
    vi.useFakeTimers()
    const { immediate, deferred } = await run(key, true)
    // GameScript は message を返さない。即時分に本文が無ければ、二重表示にならない
    expect(immediate.filter((m) => m.uiKey === 'commentBubble')).toHaveLength(0)
    const bubbles = deferred.filter((m) => m.uiKey === 'commentBubble')
    expect(bubbles).toHaveLength(1)
    expect(bubbles[0].bubble?.message).toMatch(/^テストの得点は\d+!$/)
    expect(bubbles[0].bubble?.characterKey).toBe('omiken')
    // 従来は GameScript の delaySeconds 3.5 (+ basicDelaySeconds)。シナリオ側は step の 3.5 秒後に、basicDelaySeconds の遅れで出る
    const step = Object.values(preset.assets.scenarios[key].steps).find(
      (st) => st.kind === 'message' && st.uiKey === 'commentBubble'
    )
    expect(step?.delaySeconds).toBe(3.5)
    expect(step && 'sound' in step ? step.sound : '').toBe('decision')
    expect(bubbles[0].delaySeconds).toBe(preset.settings.generator.basicDelaySeconds)
  })

  it('コメントなし: 既定のプレースホルダー(userId = test)で、ボット名の本文が出る(従来どおり)', async () => {
    vi.useFakeTimers()
    const key = 'GouseiSuika_aa1ece5f-6985-4900-a2a4-e6b92f66a41f'
    const { deferred } = await run(key, false, { userId: 'test', user: 'テスト' })
    const bubbles = deferred.filter((m) => m.uiKey === 'commentBubble')
    expect(bubbles).toHaveLength(1)
    expect(bubbles[0].bubble?.message).toMatch(/^おみくじBOTの得点は\d+!$/)
  })

  it('コメントなし(omiken なし)では、ランキングに出ない', async () => {
    vi.useFakeTimers()
    const { immediate, deferred } = await run('GouseiSuikaWhale_aa1ece5f-6985-4900-a2a4-e6b92f66a41f', false)
    expect([...immediate, ...deferred].map(toRankingEntry).filter((e) => e !== null)).toHaveLength(0)
  })
})
