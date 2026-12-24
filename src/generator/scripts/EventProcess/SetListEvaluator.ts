// src/generator/scripts/EventProcess/SetListEvaluator.ts
import type { SetListEventType, SetListTimingType } from '@/types/OmikujiData'
import type { SetListUpdate } from '@/sdk/connection/OneSDKHub'

/** 前回の内容。null は、まだ受け取っていない */
export type SetListSnapshot = {
  requestIds: ReadonlySet<number> | null
  completed: { listId: number; ids: ReadonlySet<number> } | null
}

export type SetListChange = { title: string; name: string; timing: SetListTimingType }

export const emptySetListSnapshot: SetListSnapshot = { requestIds: null, completed: null }

/** 前回との差分を拾う。最初の内容と、セットリストを切り替えた直後は、覚えるだけ */
export function diffSetList(previous: SetListSnapshot, update: SetListUpdate) {
  let changes: SetListChange[] = []

  if (update.type === 'request') {
    const known = previous.requestIds
    if (known) {
      changes = update.items
        .filter((item) => !known.has(item.id))
        .map((item) => ({ title: item.title, name: item.username, timing: 'request' }))
    }
    return { next: { ...previous, requestIds: new Set(update.items.map((item) => item.id)) }, changes }
  }

  const { id: listId, completed } = update.setList
  const known = previous.completed
  if (known && known.listId === listId) {
    changes = completed
      .filter((music) => !known.ids.has(music.id))
      .map((music) => ({ title: music.name, name: '', timing: 'completed' }))
  }
  return { next: { ...previous, completed: { listId, ids: new Set(completed.map((music) => music.id)) } }, changes }
}

export function filterSetListEvents(rules: readonly SetListEventType[], timing: SetListTimingType): SetListEventType[] {
  return rules.filter((rule) => rule.isEnabled && rule.trigger.timings.includes(timing))
}
