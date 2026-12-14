// src/generator/scripts/trigger/TriggerChecker.ts
import { OmikenCommentType } from '@/types/OmikenComment'
import {
  AccessConditionType,
  CountConditionType,
  GiftConditionType,
  GiftKindType,
  SyokenConditionType,
  TriggerConditionType,
} from '@/types/engine/trigger'
import { checkAccess, checkCount, checkGift, checkSyoken } from './checkers/UserCheckersTrigger'
import { checkComment } from './checkers/ContentCheckers'
import { checkUsername } from './checkers/UserCheckers'
import { checkTimeRange } from './checkers/CheckTimeRange'
import { checkExpression } from './checkers/ExpressionChecker'

/**
 * 複合条件チェッカー
 * isServerConnected は呼び出し元が保持する最新の接続状態を渡す
 */
export function checkAllTriggers(
  omiken: OmikenCommentType,
  trigger: {
    conditions: string[]
    syoken?: SyokenConditionType[]
    access?: AccessConditionType[]
    gift?: GiftConditionType[]
    giftKinds?: GiftKindType[]
    count?: CountConditionType
    comment?: string[]
    usernames?: string[]
    timeRange?: { start: number; end: number }
    expression?: string
  },
  isServerConnected = false
): boolean {
  const checkMap: Record<TriggerConditionType, () => boolean> = {
    syoken: () => checkSyoken(omiken, trigger.syoken),
    access: () => checkAccess(omiken, trigger.access),
    gift: () => checkGift(omiken, trigger.gift, trigger.giftKinds),
    count: () => checkCount(omiken, trigger.count),
    service: () => true,
    server: () => isServerConnected,
    comment: () => checkComment(omiken.comment, trigger.comment),
    username: () => checkUsername(omiken.userName, trigger.usernames),
    timeRange: () => (trigger.timeRange ? checkTimeRange(trigger.timeRange.start, trigger.timeRange.end) : true),
    // 判定式: 評価できない場合は false
    expression: () => checkExpression(omiken, trigger.expression),
  }

  // conditions配列で指定された条件のみ実行
  // 未知の条件(新しいデータを古い版で読んだときなど)は、満たさない扱いにする。発火しすぎるより、発火しないほうが安全
  return trigger.conditions.every((conditionType) => {
    const checker = checkMap[conditionType as keyof typeof checkMap]
    return checker ? checker() : false
  })
}
