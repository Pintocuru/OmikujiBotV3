// src/generator/scripts/EventProcess/ReactionProcessor.ts
import { useAppStore } from '@/generator/stores/useAppStore'
import {
  evaluateReactionTrigger,
  type ReactionTriggerState,
} from '@/generator/scripts/EventProcess/ReactionTriggerEvaluator'
import { GetReactions, unsubscribeReactions } from '@/sdk/subscribe/GetReactions'
import { retryUntilSuccess } from '@/sdk/connection/retryUntilSuccess'
import { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { describeError, showErrorNotice } from '@/generator/scripts/Notice/showNotice'

export class EventReactionProcessor {
  private store = useAppStore()
  private readonly omikujiProcessor = new OmikujiProcessor()

  /** 購読の世代。stop / 再 start で進め、古い購読のコールバックを無効にする */
  private session = 0

  /** 最初の購読に失敗したときの、再試行をやめる関数 */
  private cancelRetry: (() => void) | null = null

  /** ルールごとの評価状態(イベントの key → 状態) */
  private readonly triggerStates = new Map<string, ReactionTriggerState>()

  /**
   * リアクション購読を開始する。
   * 既存の購読があれば先に停止してからリスタートする。
   */
  startReactions(): void {
    this.stopReactions()
    const session = this.session

    const subscribe = () =>
      GetReactions((aggregated) => {
        // 停止後(または再起動後)に届いた古い購読のコールバックは無視
        if (session !== this.session) return
        this.evaluateReactionRules(aggregated).catch((error) => {
          console.error('[EventReactionProcessor] リアクションイベントの処理エラー:', error)
          showErrorNotice(`リアクションイベントの処理エラー: ${describeError(error)}`)
        })
      })

    subscribe()
      .then((ok) => {
        if (ok || session !== this.session) return
        // わんコメ未起動などで最初の接続に失敗したまま、にならないよう、つながるまで裏で再試行する
        // (一度つながったあとの切断・再接続は OneSDK が行う)
        console.warn('Reaction購読失敗: つながるまで再試行します')
        this.cancelRetry = retryUntilSuccess(async () => session === this.session && (await subscribe()))
      })
      .catch((error) => {
        console.error('Reaction購読失敗', error)
        showErrorNotice(`リアクションの購読に失敗しました: ${describeError(error)}`)
      })
  }

  /**
   * リアクション購読を停止し、統計をリセットする。
   */
  stopReactions(): void {
    this.session++
    this.cancelRetry?.()
    this.cancelRetry = null
    unsubscribeReactions()
    this.store.reactionStats.reset()
    this.triggerStates.clear()
  }

  /**
   * 有効なリアクションルールをorder順に評価し、
   * トリガー条件を満たしたルールのおみくじを実行してBotMessageをスケジュールする。
   */
  private async evaluateReactionRules(aggregated: Record<string, number>): Promise<void> {
    const enabledEvents = Object.values(this.store.data.events.reactions)
      .filter((rule) => rule.isEnabled)
      .sort((a, b) => a.order - b.order)

    const stats = this.store.reactionStats
    const now = Date.now()
    // 記録前の直近回数を測る。閾値未満へ戻っていた windowReach ルールを再武装するため。
    const previousWindowCounts = new Map(
      enabledEvents.map((rule) => [
        rule.key,
        rule.trigger.comparison === 'windowReach'
          ? stats.getRecentCount(rule.trigger.reactions, rule.trigger.windowSeconds * 1000, now)
          : 0,
      ])
    )
    stats.record(aggregated)

    // 先に全ルールを判定し(判定は同期)、そのあとで順に実行する
    const firedEvents = enabledEvents.filter((rule) => {
      const state = this.triggerStates.get(rule.key) ?? { previousTotal: 0, windowArmed: true }
      const result = evaluateReactionTrigger(rule.trigger, stats, state, previousWindowCounts.get(rule.key) ?? 0, now)
      this.triggerStates.set(rule.key, result.state)
      return result.fired
    })

    for (const rule of firedEvents) {
      // 1 件の失敗で、残りのルールを止めない
      try {
        const messages = await this.omikujiProcessor.executeOmikuji(rule.mikujiKey)
        this.store.scheduleBotMessages(messages)
      } catch (error) {
        console.error(`[EventReactionProcessor] "${rule.name}" の実行エラー:`, error)
        showErrorNotice(`リアクションイベント「${rule.name}」の実行エラー: ${describeError(error)}`)
      }
    }
  }
}
