// src/editor/stores/navigationHistory.test.ts
import { describe, expect, it } from 'vitest'
import {
  backNavigationHistory,
  canMoveNavigationHistory,
  createNavigationHistory,
  forwardNavigationHistory,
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
})
