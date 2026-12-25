// src/types/OmikujiData/events/CommentTriggerSchema.test.ts
import { describe, expect, it } from 'vitest'
import { CommentTriggerSchema, isCommentTriggerCondition } from './CommentTriggerSchema'

describe('CommentTriggerSchema の syoken / count', () => {
  it('条件として扱え、項目のない既存データも読める', () => {
    expect(['syoken', 'count'].every(isCommentTriggerCondition)).toBe(true)
    const trigger = CommentTriggerSchema.parse({ conditions: ['comment'] })
    expect(trigger.syoken).toEqual([])
    expect(trigger.count).toBeDefined()
  })
})
