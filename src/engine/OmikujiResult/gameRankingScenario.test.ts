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
    async (step, o) => gouseiSuika.run(step.queryString, o, { locale: 'ja' }),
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

  // スイカ(gameScript + scenarioCall) → スイカ共通(gameRanking 宛て message step + 投稿 step)
  const suikaKey = 'GouseiSuika_aa1ece5f-6985-4900-a2a4-e6b92f66a41f'
  const commonKey = 'GouseiSuika_aa1ece5f-6985-4900-a2a4-e6b92f66a41f_copy_1798279716658'

  it('コメントありで、ランキングの値が出る', async () => {
    vi.useFakeTimers()
    const { immediate, deferred } = await run(suikaKey, true)
    // GameScript は直接ランキングを出さない。即時分に gameRanking が無ければ、二重表示にならない
    expect(immediate.map(toRankingEntry).filter((e) => e !== null)).toHaveLength(0)
    const rankings = deferred.map(toRankingEntry).filter((e) => e !== null)
    expect(rankings).toHaveLength(1)
    const [entry] = rankings
    expect(entry.slots.gameKey).toBe('GouseiSuika')
    expect(entry.slots.symbol).not.toBe('')
    expect(entry.slots.listName).toBe('') // 空 → UI は user.userName を使う
    expect(entry.slots.scoreText).toBe(String(entry.slots.score))
    expect(Number.isFinite(entry.slots.score)).toBe(true)
    expect(entry.user.userId).toBe('u9')
    expect(entry.user.userName).toBe('テスト')
    // step は (3.5 - basicDelaySeconds) 秒後に実行され、出力の遅れは basicDelaySeconds なので、合計で 3.5 秒
    const step = Object.values(preset.assets.scenarios[commonKey].steps).find(
      (st) => st.kind === 'message' && st.uiKey === 'gameRanking'
    )
    expect(step?.delaySeconds).toBe(3.5 - preset.settings.generator.basicDelaySeconds)
    const delayed = deferred.find((m) => m.uiKey === 'gameRanking')
    expect(delayed?.delaySeconds).toBe(preset.settings.generator.basicDelaySeconds)
  })

  it('本文は投稿step(post)で、commentBubble宛てmessage stepはない', () => {
    const allSteps = Object.values(preset.assets.scenarios).flatMap((sc) => Object.values(sc.steps))
    expect(allSteps.some((st) => st.kind === 'message' && st.uiKey === 'commentBubble')).toBe(false)
    const post = Object.values(preset.assets.scenarios[commonKey].steps).find((st) => st.kind === 'post')
    expect(post?.delaySeconds).toBe(3.5)
    expect(post && 'characterKey' in post ? post.characterKey : '').toBe('omiken')
  })

  it('コメントなし(omiken なし)では、ランキングに出ない', async () => {
    vi.useFakeTimers()
    const { immediate, deferred } = await run(suikaKey, false)
    expect([...immediate, ...deferred].map(toRankingEntry).filter((e) => e !== null)).toHaveLength(0)
  })
})
