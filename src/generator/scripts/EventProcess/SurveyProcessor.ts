// src/generator/scripts/EventProcess/SurveyProcessor.ts
import { useAppStore } from '@/generator/stores/useAppStore'
import { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { filterSurveyEvents, parseSurveyValues } from '@/generator/scripts/EventProcess/SurveyEvaluator'
import { GetSurveys, unsubscribeSurveys } from '@/sdk/subscribe/GetSurveys'
import type { SurveyPayload } from '@/sdk/connection/OneSDKHub'
import { retryUntilSuccess } from '@/sdk/connection/retryUntilSuccess'
import { describeError, showErrorNotice } from '@/generator/scripts/Notice/showNotice'

export class EventSurveyProcessor {
  private store = useAppStore()
  private readonly omikujiProcessor = new OmikujiProcessor()

  /** 購読の世代。stop / 再 start で進め、古い購読のコールバックを無効にする */
  private session = 0

  /** 最初の購読に失敗したときの、再試行をやめる関数 */
  private cancelRetry: (() => void) | null = null

  startSurveys(): void {
    this.stopSurveys()
    const session = this.session

    const subscribe = () =>
      GetSurveys((payload) => {
        if (session !== this.session) return
        this.handleSurvey(payload).catch((error) => {
          console.error('[EventSurveyProcessor] アンケートイベントの処理エラー:', error)
          showErrorNotice(`アンケートイベントの処理エラー: ${describeError(error)}`)
        })
      })

    subscribe()
      .then((ok) => {
        if (ok || session !== this.session) return
        console.warn('アンケート購読失敗: つながるまで再試行します')
        this.cancelRetry = retryUntilSuccess(async () => session === this.session && (await subscribe()))
      })
      .catch((error) => {
        console.error('アンケート購読失敗', error)
        showErrorNotice(`アンケートの購読に失敗しました: ${describeError(error)}`)
      })
  }

  /** 購読を停止する(プレースホルダーの値は残す) */
  stopSurveys(): void {
    this.session++
    this.cancelRetry?.()
    this.cancelRetry = null
    unsubscribeSurveys()
  }

  private async handleSurvey({ platform, timing, data }: SurveyPayload): Promise<void> {
    // イベントの有無にかかわらず、値は先に更新する
    this.store.surveyState.update(parseSurveyValues(platform, data))

    for (const rule of filterSurveyEvents(Object.values(this.store.data.events.surveys), timing)) {
      // 1 件の失敗で、残りのルールを止めない
      try {
        const messages = await this.omikujiProcessor.executeOmikuji(rule.mikujiKey)
        this.store.scheduleBotMessages(messages)
      } catch (error) {
        console.error(`[EventSurveyProcessor] "${rule.name}" の実行エラー:`, error)
        showErrorNotice(`アンケートイベント「${rule.name}」の実行エラー: ${describeError(error)}`)
      }
    }
  }
}
