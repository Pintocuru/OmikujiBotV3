// src/generator/scripts/EventProcess/OmikujiProcessor.ts
import { toScenarioRunTarget } from './toScenarioRunTarget'
import {
  getEventTarget,
  type EventType,
  MikujiItemsType,
  OmikujiItemControlType,
  OmikujiItemStepsType,
  OmikujiItemType,
  ScenarioStepType,
  sortedStepsFromRecord,
} from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'

import { useAppStore } from '@/generator/stores/useAppStore'
import { useManagerStore } from '@/manager/stores/useManagerStore'
import { checkNonCommentTriggers } from '@/generator/scripts/trigger/TriggerChecker'
import { BotMessageType } from '@/types/generator'
import { drawOmikuji } from '@/engine/DrawOmikuji/DrawOmikuji'
import { OmikujiResultProcessor } from '@/engine/OmikujiResult/OmikujiResultProcessor'
import { buildDefaultPlaceholders } from '@/generator/scripts/EventProcess/DefaultPlaceholderBuilder'
import { acquireCooldown, type CooldownBlock } from '@/generator/scripts/EventProcess/CooldownGate'
import { showControlNotice, showCooldownBlockNotice, showErrorNotice } from '@/generator/scripts/Notice/showNotice'

/** シナリオの実行に必要な情報(みくじ箱のアイテム、または直接接続のイベント) */
export type ScenarioRunTarget = Pick<OmikujiItemStepsType, 'name' | 'key' | 'scenarioKey' | 'cooldownSeconds'>

/** runSteps の結果 */
export interface RunStepsResult {
  /** delaySeconds が 0 のステップから、すぐ生成された BotMessage (遅延分は、実行時刻に store へ直接スケジュールされる) */
  messages: BotMessageType[]
  /** BotMessage を作るステップがあったか (遅延分を含む) */
  handled: boolean
}

/**
 * おみくじの実行。
 * 前提: おみくじのデータ (store.data) は、起動時に1回読み込んだものを使い続ける。
 * (OBS で表示するだけのジェネレーターなので、動作中にデータを差し替える機能は持たない。差し替えたいときはリロードする)
 * タイマー・配信数値・リアクション・パッドの各 Processor は、このインスタンスを使い回す。
 */
export class OmikujiProcessor {
  private readonly store = useAppStore()
  private readonly omikujiResult: OmikujiResultProcessor

  constructor() {
    this.omikujiResult = new OmikujiResultProcessor(
      this.store.data,
      this.store.scriptManager.playScript,
      this.store.placeholderVariable
    )
  }

  /**
   * イベントの接続先を実行する(コメントイベント以外)。
   * みくじ箱なら抽選、シナリオ直接接続なら抽選なしで実行する。
   */
  async executeEvent(event: EventType, omiken?: OmikenCommentType): Promise<BotMessageType[]> {
    const target = getEventTarget(event)
    if (target.kind !== 'scenario') return this.executeOmikuji(target.key, omiken)

    const runTarget = toScenarioRunTarget(event)
    if (!this.tryAcquireCooldown(runTarget, omiken)) return []
    return (await this.runSteps(runTarget, omiken)).messages
  }

  /**
   * おみくじ抽選 & 実行
   * @param mikujiKey data.assets.mikuji のキー (接続先の key)
   */
  async executeOmikuji(mikujiKey: string, omiken?: OmikenCommentType): Promise<BotMessageType[]> {
    const mikujiBox = this.store.data.assets.mikuji[mikujiKey]?.omikuji ?? []
    const managerStore = useManagerStore()
    const candidates = mikujiBox.filter((item) => {
      const trigger = item.lottery.trigger
      return !trigger || checkNonCommentTriggers(trigger, managerStore.isServerConnected)
    })
    const item = this.lotteryOmikujiItem(candidates)

    if (!item) return []

    // control: 評価ブロックの評価と通知だけ行う (return / continue はコメントイベントだけの意味)
    if (item.kind === 'control') {
      this.handleControl(item, omiken)
      return []
    }

    // クールダウン中は何も実行しない
    if (!this.tryAcquireCooldown(item, omiken)) return []

    return (await this.runSteps(item, omiken)).messages
  }

  /**
   * cooldownSeconds による実行可否の判定。通過した場合は記録を更新する。
   * runSteps の直前に呼ぶこと (並列処理でも判定と記録が同期的に完結する)。
   * ブロックされたときは、コンソールに理由を出し、設定がオンならコメントしたユーザーを画面に通知する。
   */
  tryAcquireCooldown(item: ScenarioRunTarget, omiken?: OmikenCommentType): boolean {
    const result = acquireCooldown(item.cooldownSeconds, this.cooldownLabel(item))
    if (result.allowed) return true
    this.reportCooldownBlock(item, result, omiken)
    return false
  }

  /**
   * ブロックを通知する。
   * - コンソール: 常に出す(設定時に原因を調べるため)
   * - 画面: コメントがきっかけのとき(ユーザー名があるとき)だけ。表示するかは設定(showCooldownNotice)に従う。タイマーなどは知らせても意味がない
   */
  private reportCooldownBlock(item: ScenarioRunTarget, block: CooldownBlock, omiken?: OmikenCommentType): void {
    const { blockedBy, remainingSeconds } = block
    console.info(
      `[cooldown] "${this.cooldownLabel(item)}" をブロック: "${blockedBy.label}"(${blockedBy.seconds}秒)により、あと ${remainingSeconds.toFixed(1)} 秒`
    )
    if (omiken) showCooldownBlockNotice(omiken.userName, remainingSeconds)
  }

  /** ログ用の名前: アイテム名 → シナリオ名 → key の順 */
  private cooldownLabel(item: ScenarioRunTarget): string {
    return item.name || this.store.data.assets.scenarios[item.scenarioKey]?.name || item.key
  }

  /**
   * おみくじ抽選
   * isPriority が true のアイテムが複数ある場合は、配列の先頭側が必ず選ばれる
   */
  private lotteryOmikujiItem(mikujiBox: MikujiItemsType): OmikujiItemType | null {
    try {
      return drawOmikuji(mikujiBox)
    } catch (error) {
      this.reportError(`おみくじ実行エラー ${error}`)
      return null
    }
  }

  /**
   * control アイテムを実行する: 評価ブロック {{ }} の評価 → 通知 (即時表示。title が空なら出さない)
   * @returns 'return': 以降のイベントを止める / 'continue': 次のイベントへ進む (コメントイベントだけが使う)
   */
  handleControl(item: OmikujiItemControlType, omiken?: OmikenCommentType): OmikujiItemControlType['command'] {
    if (item.variable.trim()) {
      this.omikujiResult.evaluateVariable(item.variable, this.getDefaultPlaceholders(omiken))
    }
    showControlNotice(item.notice)
    return item.command
  }

  /**
   * steps を delaySeconds の時刻どおりに実行する (評価ブロックもその時刻に評価される)。
   * 前の step (variable など) の結果に後の step が依存する可能性があるため、並列にはしない。
   * 遅延分の BotMessage は、各ステップの実行時刻に store へスケジュールする。
   */
  async runSteps(item: ScenarioRunTarget, omiken: OmikenCommentType | undefined): Promise<RunStepsResult> {
    const steps = this.resolveScenarioSteps(item)
    const defaultPlaceholders = this.getDefaultPlaceholders(omiken)

    const { messages, handled } = await this.omikujiResult.processTimeline(
      steps,
      defaultPlaceholders,
      omiken,
      (deferred) => this.store.scheduleBotMessages(this.attachOrigin(deferred, omiken))
    )

    return { messages: this.attachOrigin(messages, omiken), handled }
  }

  /**
   * scenarioKey から実行するシナリオの steps を取得する。
   * 空・存在しない key は実行時エラーとしてわんコメへ通知する(スキーマ側は '' を許容している)。
   */
  private resolveScenarioSteps(item: ScenarioRunTarget): ScenarioStepType[] {
    const key = item.scenarioKey
    if (!key) {
      this.reportError(`「${item.name}」にシナリオが設定されていません`)
      return []
    }

    const scenario = this.store.data.assets.scenarios[key]
    if (!scenario) {
      this.reportError(`「${item.name}」のシナリオ "${key}" が見つかりません`)
      return []
    }
    return sortedStepsFromRecord(scenario.steps)
  }

  /**
   * origin を付与する共通処理
   */
  private attachOrigin(messages: BotMessageType[], omiken?: OmikenCommentType): BotMessageType[] {
    return messages.map((m) => ({ ...m, origin: omiken }))
  }

  /**
   * comment用デフォルトのプレースホルダー情報を設定
   */
  private getDefaultPlaceholders(omiken?: OmikenCommentType): Record<string, string | number> {
    return buildDefaultPlaceholders(this.store, omiken)
  }

  /**
   * 実行時エラーをコンソールと、配信画面の右下の通知へ知らせる
   * (わんコメへの投稿はしない。読み上げに乗り、視聴者にも目立つため)
   */
  private reportError(msg: string): void {
    console.error(msg)
    showErrorNotice(msg)
  }
}
