// src/generator/scripts/EventProcess/SpreadsheetsProcessor.ts
import { watch } from 'vue'
import { useAppStore } from '@/generator/stores/useAppStore'
import { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { createSerialQueue, fireEventRules } from '@/generator/scripts/EventProcess/fireEventRules'
import { extractSheetValues, pickNewRows } from '@/generator/scripts/EventProcess/SpreadsheetEvaluator'
import { buildSheetRequestUrl, fetchSheetRows } from '@/common/GoogleSheet/googleSheet'
import type { SpreadsheetsEventType } from '@/types/OmikujiData'
import { describeError, showErrorNotice } from '@/generator/scripts/Notice/showNotice'

const SHEET_POLL_INTERVAL_MS = 15_000

/** 同じシート(取得先 URL が同じ)のイベントは、1回の取得にまとめる */
export class EventSpreadsheetsProcessor {
  private store = useAppStore()
  private readonly omikujiProcessor = new OmikujiProcessor()
  private readonly enqueue = createSerialQueue('スプレッドシートイベント')

  private stopWatch: (() => void) | null = null
  private timer: ReturnType<typeof setInterval> | null = null
  private session = 0
  private running = false
  /** 取得先ごとの、前回の行数 */
  private readonly rowCounts = new Map<string, number>()
  /** 失敗を通知済みの取得先(15秒ごとに繰り返し出さない) */
  private readonly failed = new Set<string>()

  start(): void {
    this.stop()
    this.stopWatch = watch(
      () => [...this.groups().keys()].join('\n'),
      (keys) => (keys ? this.startPolling() : this.stopPolling()),
      { immediate: true }
    )
  }

  stop(): void {
    this.stopWatch?.()
    this.stopWatch = null
    this.stopPolling()
  }

  private groups(): Map<string, SpreadsheetsEventType[]> {
    const groups = new Map<string, SpreadsheetsEventType[]>()
    for (const rule of Object.values(this.store.data.events.spreadsheets)) {
      const key = rule.isEnabled ? buildSheetRequestUrl(rule.trigger) : null
      if (key) groups.set(key, [...(groups.get(key) ?? []), rule])
    }
    return groups
  }

  private startPolling(): void {
    // 動作中なら、次の周期で新しい取得先も読まれる
    if (this.timer) return
    void this.poll(this.session)
    this.timer = setInterval(() => void this.poll(this.session), SHEET_POLL_INTERVAL_MS)
  }

  private stopPolling(): void {
    this.session++
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    this.running = false
    this.rowCounts.clear()
    this.failed.clear()
  }

  private async poll(session: number): Promise<void> {
    if (this.running) return
    this.running = true
    const groups = this.groups()
    // 使わなくなった取得先は忘れる(戻したときに、古い行を発火しない)
    for (const key of this.rowCounts.keys()) if (!groups.has(key)) this.rowCounts.delete(key)

    await Promise.all(
      [...groups].map(async ([key, rules]) => {
        try {
          const rows = await fetchSheetRows(rules[0].trigger)
          if (session !== this.session) return
          const newRows = pickNewRows(this.rowCounts.get(key) ?? null, rows)
          this.rowCounts.set(key, rows.length)
          this.failed.delete(key)
          for (const row of newRows) this.enqueue(() => this.fire(row, rules))
        } catch (error) {
          if (session !== this.session || this.failed.has(key)) return
          this.failed.add(key)
          console.error('[SpreadsheetsProcessor] 取得に失敗しました:', error)
          showErrorNotice(`スプレッドシートの取得に失敗しました: ${describeError(error)}`)
        }
      })
    )
    if (session === this.session) this.running = false
  }

  /** 列の指定はイベントごとに違うので、1件ずつ値を入れてから実行する */
  private async fire(row: string[], rules: SpreadsheetsEventType[]): Promise<void> {
    for (const rule of rules) {
      this.store.externalEventState.update(extractSheetValues(row, rule.trigger))
      await fireEventRules(this.omikujiProcessor, [rule], 'スプレッドシートイベント')
    }
  }
}
