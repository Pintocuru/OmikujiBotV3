import { describe, expect, it } from 'vitest'
import { hasUnreachableCommentEvent } from './unreachableCommentEvent'
import type { CommentEventType, MikujiItemsType } from '@/types/OmikujiData'

const event = (id: string, conditions: string[] = [], isEnabled = true) =>
  ({ id, isEnabled, mikujiKey: id, trigger: { conditions } }) as unknown as CommentEventType

const unconditionalItems = [{ lottery: { criteria: null } }] as unknown as MikujiItemsType
const conditionalItems = [
  { lottery: { criteria: { conditions: ['comment'] } } },
] as unknown as MikujiItemsType

describe('hasUnreachableCommentEvent', () => {
  it('無条件イベントと、その後ろのイベントの両方で警告する', () => {
    const first = event('first')
    const second = event('second', ['comment'])
    const events = [first, second]
    const getItems = () => unconditionalItems

    expect(hasUnreachableCommentEvent(first, events, getItems)).toBe(true)
    expect(hasUnreachableCommentEvent(second, events, getItems)).toBe(true)
  })

  it('最後の無条件イベントは警告しない', () => {
    const first = event('first', ['comment'])
    const last = event('last')
    const events = [first, last]

    expect(hasUnreachableCommentEvent(last, events, () => unconditionalItems)).toBe(false)
  })

  it('おみくじ全てに追加条件があれば警告しない', () => {
    const first = event('first')
    const second = event('second', ['comment'])

    expect(hasUnreachableCommentEvent(first, [first, second], () => conditionalItems)).toBe(false)
  })
})
