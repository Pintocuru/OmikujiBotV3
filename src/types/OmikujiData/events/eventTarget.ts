// src/types/OmikujiData/events/eventTarget.ts

/** イベントの接続先。none は未接続 */
export type EventTarget = { kind: 'mikuji' | 'scenario'; key: string } | { kind: 'none'; key: '' }

/**
 * イベントの接続先を判定する。
 * mikujiKey と scenarioKey の両方がある場合は mikujiKey を優先し、scenarioKey は無視する。
 * 接続先を参照するときは、キーを直接読まずにこの関数を通すこと。
 */
export const getEventTarget = (event: { mikujiKey?: string; scenarioKey?: string }): EventTarget => {
  if (event.mikujiKey) return { kind: 'mikuji', key: event.mikujiKey }
  if (event.scenarioKey) return { kind: 'scenario', key: event.scenarioKey }
  return { kind: 'none', key: '' }
}
