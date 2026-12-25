// src/generator/scripts/EventProcess/CommentProcessor.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EventCommentProcessor } from './CommentProcessor'

const mocks = vi.hoisted(() => ({
  events: [] as Record<string, unknown>[],
  run: vi.fn(),
  cooldown: vi.fn(),
  scheduled: vi.fn(),
}))

vi.mock('@/generator/stores/useAppStore', () => ({
  useAppStore: () => ({
    data: { events: { comments: mocks.events }, assets: { mikuji: {} } },
    scheduleBotMessages: mocks.scheduled,
  }),
}))
vi.mock('@/manager/stores/useManagerStore', () => ({ useManagerStore: () => ({ isServerConnected: true }) }))
vi.mock('@/generator/scripts/trigger/TriggerChecker', () => ({
  checkAllTriggers: () => true,
  checkCriteriaTriggers: () => true,
}))
vi.mock('@/generator/scripts/Notice/showNotice', () => ({ describeError: String, showErrorNotice: vi.fn() }))
vi.mock('@/generator/scripts/EventProcess/OmikujiProcessor', () => ({
  OmikujiProcessor: class {
    tryAcquireCooldown = mocks.cooldown
    runSteps = mocks.run
  },
}))

const direct = (scenarioKey: string) => ({ isEnabled: true, name: scenarioKey, mikujiKey: '', scenarioKey })
const omiken = {} as never
const executed = () => mocks.run.mock.calls.map(([event]) => event.scenarioKey)

describe('コメントイベントの直接接続', () => {
  beforeEach(() => {
    mocks.events.length = 0
    mocks.events.push(direct('first'), direct('second'))
    mocks.run.mockReset()
    mocks.cooldown.mockReset().mockReturnValue(true)
    mocks.scheduled.mockReset()
  })

  it('handled なら、後続イベントを評価しない', async () => {
    mocks.run.mockResolvedValue({ messages: [], handled: true })
    await new EventCommentProcessor().respondToComments([omiken])
    expect(executed()).toEqual(['first'])
  })

  it('handled でなければ、順に次のイベントへ進む', async () => {
    mocks.run.mockResolvedValue({ messages: [], handled: false })
    await new EventCommentProcessor().respondToComments([omiken])
    expect(executed()).toEqual(['first', 'second'])
  })

  it('クールダウン中は実行せず、後続も止める(判定は1回だけ)', async () => {
    mocks.cooldown.mockReturnValue(false)
    await new EventCommentProcessor().respondToComments([omiken])
    expect(executed()).toEqual([])
    expect(mocks.cooldown).toHaveBeenCalledTimes(1)
  })
})
