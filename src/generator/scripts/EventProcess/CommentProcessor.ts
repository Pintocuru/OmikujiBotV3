// src/generator/scripts/EventProcess/CommentProcessor.ts
import { CommentEventType, getEventTarget, MikujiItemsType } from '@/types/OmikujiData/'
import { OmikenCommentType } from '@/types/OmikenComment'
import { BotMessageSchema, BotMessageType } from '@/types/generator'

import { useAppStore } from '@/generator/stores/useAppStore'
import { useManagerStore } from '@/manager/stores/useManagerStore'
import { drawOmikuji } from '@/engine/DrawOmikuji/DrawOmikuji'
import { checkAllTriggers } from '@/generator/scripts/trigger/TriggerChecker'
import { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { toScenarioRunTarget } from '@/generator/scripts/EventProcess/toScenarioRunTarget'
import { describeError, showErrorNotice } from '@/generator/scripts/Notice/showNotice'

/** 1 ルールの処理結果。handled が true なら、以降のルールは評価しない */
interface RuleResult {
  messages: BotMessageType[]
  handled: boolean
}

const NOT_HANDLED: RuleResult = { messages: [], handled: false }

/** 空のメッセージを返して、以降のルールを評価しない */
const stopFollowingRules = (): RuleResult => ({
  messages: [BotMessageSchema.parse({ uiKey: 'commentBubble' })],
  handled: true,
})

export class EventCommentProcessor {
  private readonly store = useAppStore()
  private readonly managerStore = useManagerStore()

  /**
   * メイン処理: コメントを処理して拡張コメントを作成
   */
  async respondToComments(omikens: OmikenCommentType[]): Promise<void> {
    if (omikens.length === 0) return
    const botMessagesArrays = await Promise.all(omikens.map((omiken) => this.processUserComment(omiken)))
    const messages = botMessagesArrays.flat()
    this.store.scheduleBotMessages(messages)
  }

  /**
   * ユーザーコメントの処理
   */
  private async processUserComment(omiken: OmikenCommentType): Promise<BotMessageType[]> {
    try {
      const sortedRules = this.getSortedEnabledRules()

      for (const rule of sortedRules) {
        // 1 件のイベントの失敗で、残りのイベントを止めない
        try {
          const { messages, handled } = await this.processRule(omiken, rule)

          // イベントが成功し、botメッセージが生成された(遅延して生成されるものを含む)場合はここで終了
          if (handled) return messages
        } catch (error) {
          console.error(`コメントイベント "${rule.name}" の処理エラー:`, error)
          showErrorNotice(`コメントイベント「${rule.name}」の処理エラー: ${describeError(error)}`)
        }
      }

      return []
    } catch (error) {
      console.error('ユーザーコメント処理エラー:', error)
      showErrorNotice(`コメント処理エラー: ${describeError(error)}`)
      return []
    }
  }

  /**
   * 単一イベントの処理
   */
  private async processRule(omiken: OmikenCommentType, event: CommentEventType): Promise<RuleResult> {
    const { data } = this.store

    // コメントイベントの条件チェック
    if (!checkAllTriggers(omiken, event.trigger, this.managerStore.isServerConnected)) return NOT_HANDLED

    // シナリオ直接接続: 抽選せずに実行する。handled とクールダウンの扱いは、みくじ箱経由と同じ
    const target = getEventTarget(event)
    if (target.kind === 'scenario') {
      const processor = new OmikujiProcessor()
      const runTarget = toScenarioRunTarget(event)
      if (!processor.tryAcquireCooldown(runTarget, omiken)) return stopFollowingRules()
      return processor.runSteps(runTarget, omiken)
    }

    // trigger フィルタ適用後に抽選
    const mikujiBox = data.assets.mikuji[target.key]
    if (!mikujiBox) return NOT_HANDLED

    const selectedItem = this.lotteryWithTrigger(mikujiBox.omikuji, omiken)
    if (!selectedItem) return NOT_HANDLED

    const omikujiProcessor = new OmikujiProcessor()

    // control 処理 (return / continue)
    if (selectedItem.kind === 'control') {
      // return: 空メッセージで以降のイベントを止める / continue: 次のイベントへ
      return omikujiProcessor.handleControl(selectedItem, omiken) === 'return' ? stopFollowingRules() : NOT_HANDLED
    }

    // 通常ステップ
    // クールダウン中: control の return と同様に、空メッセージで以降のイベントを止める
    if (!omikujiProcessor.tryAcquireCooldown(selectedItem, omiken)) return stopFollowingRules()
    return omikujiProcessor.runSteps(selectedItem, omiken)
  }

  /**
   * trigger フィルタを適用してからおみくじ抽選する
   */
  private lotteryWithTrigger(mikujiItems: MikujiItemsType, omiken: OmikenCommentType): MikujiItemsType[number] | null {
    const filtered = mikujiItems.filter((item) => {
      const trigger = item.lottery.trigger
      return !trigger || checkAllTriggers(omiken, trigger, this.managerStore.isServerConnected)
    })
    if (!filtered.length) return null
    return drawOmikuji(filtered)
  }

  /**
   * 有効な CommentEventType を取得する
   */
  private getSortedEnabledRules(): CommentEventType[] {
    return Object.values(this.store.data.events.comments).filter((rule) => rule.isEnabled)
  }
}
