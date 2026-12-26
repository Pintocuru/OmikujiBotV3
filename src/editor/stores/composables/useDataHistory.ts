// src/editor/stores/composables/useDataHistory.ts
import { computed, ref, shallowRef, toRaw, watch, type Ref } from 'vue'
import type { OmikujiDataType } from '@/types/OmikujiData'
import type { ParseIssue } from '@/types/core/ParseIssues'

export const HISTORY_LIMIT = 50
export const HISTORY_DEBOUNCE_MS = 800

type Snapshot = { json: string; key: string; issues: ParseIssue[] }

// settings.developer(テーマなど)は Undo の対象外
const serialize = (data: OmikujiDataType) =>
  JSON.stringify({ ...data, settings: { ...data.settings, developer: undefined } })

// 比較用。updatedAt だけの違いは変更とみなさない(復元直後の再 emit で Redo が消えないように)
const toKey = (json: string) => JSON.stringify(JSON.parse(json), (k, v) => (k === 'updatedAt' ? undefined : v))

const developerKey = (data: OmikujiDataType) => JSON.stringify(data.settings.developer)

/**
 * スナップショット方式の Undo / Redo
 * 通常の変更はデバウンスして1件にまとめ、step() で包んだ操作は区切って1件にする
 */
export function useDataHistory(data: Ref<OmikujiDataType>, hasChanged: Ref<boolean>, loadIssues: Ref<ParseIssue[]>) {
  const take = (): Snapshot => {
    const json = serialize(data.value)
    return { json, key: toKey(json), issues: [...loadIssues.value] }
  }

  const past = shallowRef<Snapshot[]>([])
  const future = shallowRef<Snapshot[]>([])
  const pending = ref(false)
  let present = take()
  let saved: { key: string; developer: string } | null = { key: present.key, developer: developerKey(data.value) }
  let timer: ReturnType<typeof setTimeout> | undefined
  let inStep = false

  const syncHasChanged = () => {
    hasChanged.value = !saved || saved.key !== present.key || saved.developer !== developerKey(data.value)
  }

  /** 未確定の変更を履歴に積む */
  const commit = () => {
    clearTimeout(timer)
    pending.value = false
    const next = take()
    if (next.key === present.key) {
      present = next
      return
    }
    past.value = [...past.value, present].slice(-HISTORY_LIMIT)
    future.value = []
    present = next
    syncHasChanged()
  }

  watch(
    data,
    () => {
      pending.value = toKey(serialize(data.value)) !== present.key
      clearTimeout(timer)
      timer = setTimeout(commit, HISTORY_DEBOUNCE_MS)
    },
    { deep: true }
  )

  /** 操作を1件の履歴にする。同じ tick 内の操作(プリセット追加など)はまとめる */
  const step = <A extends unknown[], R>(action: (...args: A) => R) => {
    return (...args: A): R => {
      if (!inStep) {
        commit()
        inStep = true
        queueMicrotask(() => {
          inStep = false
          commit()
        })
      }
      return action(...args)
    }
  }

  /** 別データを読み込んだら(data の差し替え)履歴を空にする */
  const resetting = <A extends unknown[], R>(load: (...args: A) => R) => {
    return (...args: A): R => {
      const before = toRaw(data.value)
      const result = load(...args)
      if (toRaw(data.value) !== before) {
        clearTimeout(timer)
        pending.value = false
        past.value = []
        future.value = []
        present = take()
        saved = hasChanged.value ? null : { key: present.key, developer: developerKey(data.value) }
      }
      return result
    }
  }

  /** 現在の状態を保存済みにする */
  const markSaved = () => {
    commit()
    saved = { key: present.key, developer: developerKey(data.value) }
    // 保存で除外分は消えるので、過去の警告も持ち越さない
    for (const snapshot of [present, ...past.value, ...future.value]) snapshot.issues = []
    loadIssues.value = []
    hasChanged.value = false
  }

  const restore = (snapshot: Snapshot) => {
    const value = JSON.parse(snapshot.json) as OmikujiDataType
    value.settings.developer = data.value.settings.developer
    // data の参照は差し替えない(差し替えると表示位置がリセットされる)
    Object.assign(data.value, value)
    loadIssues.value = [...snapshot.issues]
    present = snapshot
    syncHasChanged()
  }

  const undo = () => {
    commit()
    const target = past.value.at(-1)
    if (!target) return
    past.value = past.value.slice(0, -1)
    future.value = [...future.value, present]
    restore(target)
  }

  const redo = () => {
    commit()
    const target = future.value.at(-1)
    if (!target) return
    future.value = future.value.slice(0, -1)
    past.value = [...past.value, present]
    restore(target)
  }

  const canUndo = computed(() => pending.value || past.value.length > 0)
  const canRedo = computed(() => !pending.value && future.value.length > 0)

  return { undo, redo, canUndo, canRedo, step, resetting, markSaved }
}
