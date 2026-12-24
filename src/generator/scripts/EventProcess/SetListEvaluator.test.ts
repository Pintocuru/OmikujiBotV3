// src/generator/scripts/EventProcess/SetListEvaluator.test.ts
import { describe, expect, it } from 'vitest'
import type { SetListUpdate } from '@/sdk/connection/OneSDKHub'
import { diffSetList, emptySetListSnapshot } from './SetListEvaluator'

const request = (...ids: number[]): SetListUpdate => ({
  type: 'request',
  items: ids.map((id) => ({ id, title: `曲${id}`, username: 'u', comment: '', created_at: '', updated_at: '' })),
})
const setList = (listId: number, ...ids: number[]): SetListUpdate => ({
  type: 'setList',
  setList: {
    id: listId,
    name: '',
    items: [],
    completed: ids.map((id) => ({ id, box: 0, name: `曲${id}`, link: '', tags: [], memo: '' })),
  },
})

describe('diffSetList', () => {
  it('起動時は発火せず、増えたリクエストだけ拾う', () => {
    const first = diffSetList(emptySetListSnapshot, request(1))
    expect(first.changes).toEqual([])
    expect(diffSetList(first.next, request(1, 2)).changes).toEqual([{ title: '曲2', name: 'u', timing: 'request' }])
  })

  it('曲完了を拾い、リストの切り替えでは発火しない', () => {
    const first = diffSetList(emptySetListSnapshot, setList(1))
    const done = diffSetList(first.next, setList(1, 5))
    expect(done.changes).toEqual([{ title: '曲5', name: '', timing: 'completed' }])
    expect(diffSetList(done.next, setList(2, 9)).changes).toEqual([])
  })
})
