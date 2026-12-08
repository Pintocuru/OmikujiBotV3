// src/console/common/scripts/streamMeta.ts
// 配信状態 (OneSDK の ServiceMeta) の表示用の整形 (純粋関数)
import type { ServiceMeta } from '@onecomme.com/onesdk/types/Service'

/** startTime を ms にそろえる (秒で届いたときも ms にする。1e11 ms は 1973 年で、ms として読める値はこれより大きい) */
export function startTimeMsOf(meta: ServiceMeta): number | null {
  const startTime = meta.startTime
  if (typeof startTime !== 'number' || !Number.isFinite(startTime) || startTime <= 0) return null
  return startTime < 1e11 ? startTime * 1000 : startTime
}

/** 配信中の枠のうち、開始が一番早いものを主表示にする (開始時刻が分からないものは後ろ) */
export function primaryLiveMeta(metas: ServiceMeta[]): ServiceMeta | null {
  const live = metas.filter((meta) => meta.isLive)
  if (live.length === 0) return null
  return live.reduce((earliest, meta) => {
    const start = startTimeMsOf(meta)
    const earliestStart = startTimeMsOf(earliest)
    if (start === null) return earliest
    if (earliestStart === null) return meta
    return start < earliestStart ? meta : earliest
  })
}

/** 開始時刻からの経過時間を H:MM:SS で返す (開始時刻が分からなければ空) */
export function formatElapsed(startTimeMs: number | null, nowMs: number): string {
  if (startTimeMs === null) return ''
  const totalSeconds = Math.max(0, Math.floor((nowMs - startTimeMs) / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const p = (n: number) => String(n).padStart(2, '0')
  return `${hours}:${p(minutes)}:${p(seconds)}`
}

/** 視聴者数・高評価数の表示 (数値で届いたら桁区切り、文字列はそのまま、なければ空) */
export function formatCount(value: number | string | undefined): string {
  if (typeof value === 'number') return Number.isFinite(value) ? value.toLocaleString('ja-JP') : ''
  return value ?? ''
}
