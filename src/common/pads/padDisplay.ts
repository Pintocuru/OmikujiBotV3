// src/common/pads/padDisplay.ts
// ポン出しボタンの表示内容 (console とエディターで共通)
import { padIds, type OmikujiDataType, type PadIdType } from '@/types/OmikujiData'
import type { DaisyUIColorType } from '@/types/core/DaisyUiTheme'

export interface PadDisplay {
  /** 表示名。設定したラベル、なければ有効なイベント名。どちらもなければ空 */
  name: string
  color: DaisyUIColorType | undefined
  /** このボタンに反応する有効なイベントがあるか */
  inUse: boolean
}

export const padButtonClass: Record<DaisyUIColorType, string> = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  accent: 'btn-accent',
  neutral: 'btn-neutral',
  info: 'btn-info',
  success: 'btn-success',
  warning: 'btn-warning',
  error: 'btn-error',
}

export const describePads = (data: OmikujiDataType): Record<PadIdType, PadDisplay> => {
  const events = Object.values(data.events.pads)
  return Object.fromEntries(
    padIds.map((padId) => {
      // Generator の発火条件 (PadProcessor) と揃える
      const active = events.filter((event) => event.isEnabled && event.trigger.padId === padId)
      const style = data.settings.pads[padId]
      const first = active.map((event) => event.name.trim()).find((name) => name !== '')
      const eventName = first && active.length > 1 ? `${first} +${active.length - 1}` : (first ?? '')
      return [padId, { name: style?.label?.trim() || eventName, color: style?.color, inUse: active.length > 0 }]
    })
  ) as Record<PadIdType, PadDisplay>
}
