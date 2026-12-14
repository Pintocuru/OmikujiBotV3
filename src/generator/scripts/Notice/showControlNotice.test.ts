// src/generator/scripts/Notice/showControlNotice.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notices, registerNoticeHost, removeNotice } from '@/common/Notice/noticeState'
import { OmikujiNoticeSchema } from '@/types/OmikujiData'
import { NOTICE_DISPLAY_MS } from '@/generator/GeneratorConstants'

// showNotice.ts が import する store は、この関数では使わない
vi.mock('@/generator/stores/useAppStore', () => ({ useAppStore: () => ({}) }))

import { showControlNotice } from './showNotice'

describe('showControlNotice', () => {
  let unregister: () => void

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
    unregister = registerNoticeHost('stage')
  })

  afterEach(() => {
    notices.value.forEach((n) => removeNotice(n.id))
    unregister()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('title が空なら何も出さない', () => {
    showControlNotice(OmikujiNoticeSchema.parse({ text: '補足だけ' }))
    expect(notices.value).toHaveLength(0)
  })

  it('配信画面(stage)に、指定した kind・title・text で出す', () => {
    showControlNotice(
      OmikujiNoticeSchema.parse({ kind: 'error', title: 'プラグインがありません', text: '導入してください' })
    )
    expect(notices.value).toHaveLength(1)
    expect(notices.value[0]).toMatchObject({
      scope: 'stage',
      kind: 'error',
      title: 'プラグインがありません',
      text: '導入してください',
      durationMs: NOTICE_DISPLAY_MS.control,
    })
  })

  it('text が空なら text なしで出す', () => {
    showControlNotice(OmikujiNoticeSchema.parse({ title: 'A' }))
    expect(notices.value[0].text).toBeUndefined()
  })

  it('同じ文言を続けて呼んでも 1 件にまとまる', () => {
    const notice = OmikujiNoticeSchema.parse({ title: 'A' })
    showControlNotice(notice)
    showControlNotice(notice)
    expect(notices.value).toHaveLength(1)
  })
})
