// src/generator/scripts/EventProcess/WaitingListEvaluator.test.ts
import { describe, expect, it } from 'vitest'
import { diffWaitingList } from './WaitingListEvaluator'

const item = (id: string, status: string) => ({ id, username: id, status })
const snapshot = (...items: ReturnType<typeof item>[]) => diffWaitingList(null, items).next

describe('diffWaitingList', () => {
  it('最初のリストでは発火しない', () => {
    expect(diffWaitingList(null, [item('a', 'waiting')]).changes).toEqual([])
  })

  it('5つのタイミングを拾う', () => {
    const previous = snapshot(...['b', 'c', 'd', 'e'].map((id) => item(id, 'waiting')))
    const { changes, waitingCount } = diffWaitingList(previous, [
      item('a', 'waiting'),
      item('b', 'playing'),
      item('c', 'completed'),
      item('d', 'pending'),
      item('e', 'canceled'),
    ])
    expect(changes.map((change) => change.timing)).toEqual(['added', 'turn', 'completed', 'pending', 'canceled'])
    expect(waitingCount).toBe(1)
  })

  it('一括変化は対象ごとに拾い、変化がなければ何も返さない', () => {
    const previous = snapshot(item('a', 'playing'), item('b', 'playing'))
    const done = [item('a', 'completed'), item('b', 'completed')]
    const result = diffWaitingList(previous, done)
    expect(result.changes).toHaveLength(2)
    expect(diffWaitingList(result.next, done).changes).toEqual([])
  })
})
