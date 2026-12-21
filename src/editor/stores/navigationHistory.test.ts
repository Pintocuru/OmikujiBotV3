// src/editor/stores/navigationHistory.test.ts
import { describe, expect, it } from 'vitest'
import {
  backNavigationHistory,
  canMoveNavigationHistory,
  createNavigationHistory,
  forwardNavigationHistory,
  MAX_NAVIGATION_HISTORY,
  pushNavigationHistory,
  type NavigationLocation,
} from './navigationHistory'

const top: NavigationLocation = { kind: 'top' }
const comments: NavigationLocation = { kind: 'category', category: 'comments', itemKey: 'a' }
const mikuji: NavigationLocation = { kind: 'category', category: 'mikuji', itemKey: 'box' }
const alwaysValid = () => true

describe('navigationHistory', () => {
  it('同じ場所は積まず、戻った後の新規移動で進む履歴を切り捨てる', () => {
    let history = createNavigationHistory(top)
    history = pushNavigationHistory(history, comments)
    history = pushNavigationHistory(history, comments)
    history = pushNavigationHistory(history, mikuji)
    expect(history.entries).toEqual([top, comments, mikuji])

    const back = backNavigationHistory(history, alwaysValid)
    expect(back.location).toEqual(comments)
    history = pushNavigationHistory(back.history, top)
    expect(history.entries).toEqual([top, comments, top])
    expect(canMoveNavigationHistory(history, 1, alwaysValid)).toBe(false)
  })

  it('削除済みの場所を飛ばして戻る・進む', () => {
    let history = createNavigationHistory(top)
    history = pushNavigationHistory(history, comments)
    history = pushNavigationHistory(history, mikuji)

    const isValid = (location: NavigationLocation) => location !== comments
    const back = backNavigationHistory(history, isValid)
    expect(back.location).toEqual(top)
    expect(back.history.entries).toEqual([top, mikuji])

    const forward = forwardNavigationHistory(back.history, isValid)
    expect(forward.location).toEqual(mikuji)
  })

  it('戻り先がすべて削除済みなら移動せず、現在地を指したまま無効な場所だけ取り除く', () => {
    const history = { entries: [comments, top, mikuji], index: 1 }
    const back = backNavigationHistory(history, (location) => location !== comments)
    expect(back.location).toBeNull()
    expect(back.history).toEqual({ entries: [top, mikuji], index: 0 })
  })

  it('上限を超えたら古い履歴から捨てる', () => {
    let history = createNavigationHistory(top)
    for (let i = 0; i < MAX_NAVIGATION_HISTORY + 10; i++) {
      history = pushNavigationHistory(history, { kind: 'category', category: 'comments', itemKey: String(i) })
    }
    expect(history.entries).toHaveLength(MAX_NAVIGATION_HISTORY)
    expect(history.index).toBe(MAX_NAVIGATION_HISTORY - 1)
    expect(history.entries[history.index]).toEqual({
      kind: 'category',
      category: 'comments',
      itemKey: String(MAX_NAVIGATION_HISTORY + 9),
    })
  })
})
