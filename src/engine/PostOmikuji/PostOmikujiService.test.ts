// src/engine/PostOmikuji/PostOmikujiService.test.ts
// 枠 (サービス) の作成結果を確認して、作れなかった枠には投稿しないこと
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OmikujiDataSchema, type ScenarioStepType } from '@/types/OmikujiData'

const mocks = vi.hoisted(() => ({
  getServices: vi.fn(),
  createService: vi.fn(),
  postComment: vi.fn(),
  postSpeech: vi.fn(),
  showErrorNotice: vi.fn(),
}))

vi.mock('@/sdk/service/ServiceAPI', () => ({
  ServiceAPI: { getInstance: () => ({ getServices: mocks.getServices, createService: mocks.createService }) },
}))
vi.mock('@/generator/stores/MetaState/MetaStateService', () => ({
  ServiceMetaStore: { connect: () => ({ getCurrent: () => null }) },
}))
vi.mock('@/sdk/post/PostOneComme', () => ({ postComment: mocks.postComment, postSpeech: mocks.postSpeech }))
vi.mock('@/sdk/post/PostWordParty', () => ({ executeWordParty: vi.fn() }))
vi.mock('@/generator/scripts/Notice/showNotice', () => ({
  showErrorNotice: mocks.showErrorNotice,
  describeError: (error: unknown) => String(error),
}))

import { PostOmikujiService, slotsPostText } from './PostOmikujiService'

const FRAME_ID = 'frame-new'
const service = (id: string) => ({ id })

const makeService = (frameId = FRAME_ID) =>
  new PostOmikujiService(
    OmikujiDataSchema.parse({
      meta: {},
      assets: {
        characters: {
          c1: {
            key: 'c1',
            name: 'キャラ1',
            displayName: 'キャラ1',
            displayOption: { mode: 'comment', frameId, imageBase64: '' },
          },
        },
      },
    })
  )

const step = {
  kind: 'post',
  message: 'こんにちは',
  characterKey: 'c1',
  delaySeconds: 0,
} as unknown as ScenarioStepType

beforeEach(() => {
  vi.clearAllMocks()
  mocks.postComment.mockResolvedValue(undefined)
  mocks.postSpeech.mockResolvedValue(undefined)
})

describe('PostOmikujiService: 枠の作成', () => {
  it('枠がすでにあれば、作成せずにその枠へ投稿する', async () => {
    mocks.getServices.mockResolvedValue([service(FRAME_ID)])
    await makeService().post([step])
    expect(mocks.createService).not.toHaveBeenCalled()
    expect(mocks.postComment).toHaveBeenCalledTimes(1)
    expect(mocks.postComment.mock.calls[0][0].service.id).toBe(FRAME_ID)
    expect(mocks.postSpeech).not.toHaveBeenCalled()
  })

  it('枠を作成できたら、その枠へ投稿する', async () => {
    mocks.getServices
      .mockResolvedValueOnce([service('other')]) // post の最初の取得
      .mockResolvedValue([service('other'), service(FRAME_ID)]) // 作成後の取り直し
    mocks.createService.mockResolvedValue(service(FRAME_ID))
    await makeService().post([step])
    expect(mocks.createService).toHaveBeenCalledTimes(1)
    expect(mocks.postComment.mock.calls[0][0].service.id).toBe(FRAME_ID)
    expect(mocks.postSpeech).not.toHaveBeenCalled()
  })

  it('枠を作成できなかったら、存在しない枠には投稿せず、読み上げにする', async () => {
    mocks.getServices.mockResolvedValue([service('other')])
    mocks.createService.mockResolvedValue(null)
    await makeService().post([step])
    expect(mocks.postComment).not.toHaveBeenCalled()
    expect(mocks.postSpeech).toHaveBeenCalledTimes(1)
  })

  it('作成に失敗しても、枠が実際にはできていれば、その枠へ投稿する (同時に作られた場合など)', async () => {
    mocks.getServices
      .mockResolvedValueOnce([service('other')]) // post の最初の取得
      .mockResolvedValue([service('other'), service(FRAME_ID)]) // 失敗後の取り直し
    mocks.createService.mockResolvedValue(null)
    await makeService().post([step])
    expect(mocks.postComment.mock.calls[0][0].service.id).toBe(FRAME_ID)
    expect(mocks.postSpeech).not.toHaveBeenCalled()
  })

  it('同じ枠を使う複数の投稿が、作成に失敗したとき、どれも読み上げにする', async () => {
    mocks.getServices.mockResolvedValue([service('other')])
    mocks.createService.mockResolvedValue(null)
    await makeService().post([step, step])
    expect(mocks.postComment).not.toHaveBeenCalled()
    expect(mocks.postSpeech).toHaveBeenCalledTimes(2)
  })
})

describe('slotsPostText', () => {
  const step = {
    kind: 'message',
    uiKey: 'kujibikiPanel',
    post: true,
    slots: { result: '大吉', detail: '', score: '9' },
  }

  it('投稿 ON なら postSlots の空でない値を連結し、OFF なら空', () => {
    expect(slotsPostText(step as never)).toBe('大吉')
    expect(slotsPostText({ ...step, post: false } as never)).toBe('')
  })
})
