// src/editor/content/composables/unreachableCommentEvent.test.ts
import { describe, expect, it } from 'vitest'
import { findUnreachableCommentEventWarning } from './unreachableCommentEvent'
import type { CommentEventType, MikujiItemsType } from '@/types/OmikujiData'

const event = (id: string, conditions: string[] = [], isEnabled = true) =>
  ({ id, name: id, isEnabled, mikujiKey: id, trigger: { conditions } }) as unknown as CommentEventType

const unconditionalItems = [{ lottery: { criteria: null } }] as unknown as MikujiItemsType
const conditionalItems = [{ lottery: { criteria: { conditions: ['comment'] } } }] as unknown as MikujiItemsType

describe('findUnreachableCommentEventWarning', () => {
  it('無条件イベントと、その後ろのイベントの両方で警告する', () => {
    const first = event('first')
    const second = event('second', ['comment'])
    const events = [first, second]
    const getItems = () => unconditionalItems

    expect(findUnreachableCommentEventWarning(first, events, getItems)).toEqual({ kind: 'blocksLater' })
    expect(findUnreachableCommentEventWarning(second, events, getItems)).toEqual({
      kind: 'blockedByEarlier',
      blockerName: 'first',
    })
  })

  it('条件なしの直接接続イベントも、後ろを塞ぐ', () => {
    const direct = { ...event('direct'), mikujiKey: '', scenarioKey: 'sc' } as CommentEventType
    const events = [direct, event('second', ['comment'])]

    expect(findUnreachableCommentEventWarning(direct, events, () => undefined)).toEqual({ kind: 'blocksLater' })
  })

  it('最後の無条件イベントは警告しない', () => {
    const first = event('first', ['comment'])
    const last = event('last')
    const events = [first, last]

    expect(findUnreachableCommentEventWarning(last, events, () => unconditionalItems)).toBeUndefined()
  })

  it('おみくじ全てに追加条件があれば警告しない', () => {
    const first = event('first')
    const second = event('second', ['comment'])

    expect(findUnreachableCommentEventWarning(first, [first, second], () => conditionalItems)).toBeUndefined()
  })
})
