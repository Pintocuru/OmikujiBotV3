// src/types/OmikujiData/events/eventTarget.ts
import type { EventDestinationType } from './EventSchema'

/** イベントの接続先。none は未接続 */
export type EventTarget = { kind: 'mikuji' | 'scenario'; key: string } | { kind: 'none'; key: '' }

/** イベントの接続先を判定する(空の key は未接続扱い) */
export const getEventTarget = (event: { destination?: EventDestinationType }): EventTarget => {
  const destination = event.destination
  return destination?.key ? { kind: destination.kind, key: destination.key } : { kind: 'none', key: '' }
}
