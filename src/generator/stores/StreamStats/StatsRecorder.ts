// src/generator/stores/StreamStats/StatsRecorder.ts
// 名簿と配信統計への記録の入口。配信開始時刻より前のコメントは記録しない。
// 開始時刻が分かる前(meta 未着・配信外)に記録した分は、分かった時点で作り直して取り除く。
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { NormalizedMeta } from '@/types/generator'

/** 開始時刻が分かるまで覚えておくコメントの上限 */
const PENDING_MAX = 20_000

/** 配信中の開始時刻 (ms)。配信中でない・分からないときは null。秒で届いた値は ms にそろえる */
export const streamStartMsOf = (meta: NormalizedMeta | null): number | null => {
  if (!meta?.isLive) return null
  const startTime = meta.startTime
  if (typeof startTime !== 'number' || !Number.isFinite(startTime) || startTime <= 0) return null
  return startTime < 1e11 ? startTime * 1000 : startTime
}

export const isBeforeStreamStart = (timestamp: number, startMs: number | null): boolean =>
  startMs !== null && timestamp < startMs

interface StatsTarget {
  getMeta: () => NormalizedMeta | null
  record: (omiken: OmikenCommentType) => void
  reset: () => void
}

export class StatsRecorder {
  private startMs: number | null = null
  private pending: OmikenCommentType[] = []

  constructor(private readonly target: StatsTarget) {}

  record(omiken: OmikenCommentType): void {
    this.sync()
    if (this.startMs === null) {
      this.pending.push(omiken)
      if (this.pending.length > PENDING_MAX) this.pending.shift()
    }
    if (!isBeforeStreamStart(omiken.timestamp, this.startMs)) this.target.record(omiken)
  }

  /** meta を反映する。開始時刻が初めて分かったら、覚えておいた分から作り直す */
  sync(): void {
    const meta = this.target.getMeta()
    if (!meta?.isLive) {
      this.startMs = null
      return
    }
    const startMs = streamStartMsOf(meta)
    if (startMs === null) return // 配信中の一時的な欠落では、直前の開始時刻を保つ

    const isFirst = this.startMs === null
    this.startMs = startMs
    if (!isFirst) return

    const pending = this.pending
    this.pending = []
    this.target.reset()
    for (const omiken of pending) {
      if (!isBeforeStreamStart(omiken.timestamp, startMs)) this.target.record(omiken)
    }
  }

  /** 配信開始 (isLive false→true): 数値を空にして、開始以降に受け取り済みの分だけ数え直す */
  restart(): void {
    this.startMs = null
    this.target.reset()
    this.sync()
  }

  /** コメントのクリアなど: 覚えている分も捨てる */
  clear(): void {
    this.startMs = null
    this.pending = []
  }
}
