// src/generator/scripts/trigger/TriggerChecker.ts
import { OmikenCommentType } from '@/types/OmikenComment'
import type { CriteriaThresholdType } from '@/types/OmikujiData'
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
 * コメント・ユーザー情報が要る条件 (コメントイベント以外では評価できないので無視する)。
 * 条件の種類を足したとき、ここに入れ忘れるとコンパイルエラーになる。
 */
const COMMENT_ONLY_CONDITIONS: Record<Exclude<TriggerConditionType, 'server' | 'timeRange'>, true> = {
  comment: true,
  syoken: true,
  access: true,
  gift: true,
  count: true,
  username: true,
  expression: true,
}

/** コメント以外のイベントから引いた箱で、無視される条件かどうか */
export const isCommentOnlyCondition = (condition: string): boolean => Object.hasOwn(COMMENT_ONLY_CONDITIONS, condition)

/**
 * サーバー接続条件。server は条件の向き (true: 接続中のみ / false: 未接続のみ。既定は true)
 */
function checkServer(server: boolean | undefined, isServerConnected: boolean): boolean {
  return server === false ? !isServerConnected : isServerConnected
}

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
    expression?: string
    server?: boolean
  },
  isServerConnected = false
): boolean {
  const checkMap: Partial<Record<TriggerConditionType, () => boolean>> = {
    syoken: () => checkSyoken(omiken, trigger.syoken),
    access: () => checkAccess(omiken, trigger.access),
    gift: () => checkGift(omiken, trigger.gift, trigger.giftKinds),
    count: () => checkCount(omiken, trigger.count),
    server: () => checkServer(trigger.server, isServerConnected),
    comment: () => checkComment(omiken.comment, trigger.comment),
    username: () => checkUsername(omiken.userName, trigger.usernames),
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

/**
 * みくじ箱の criteria 専用チェッカー。
 * timeRange は CommentCriteriaSchema のみに適用する。
 */
export function checkCriteriaTriggers(
  omiken: OmikenCommentType,
  criteria: CriteriaThresholdType,
  isServerConnected = false
): boolean {
  const { conditions } = criteria
  const commonConditions = conditions.filter((condition) => condition !== 'timeRange')

  if (!checkAllTriggers(omiken, { ...criteria, conditions: commonConditions }, isServerConnected)) return false
  if (!conditions.includes('timeRange')) return true

  return checkTimeRange(criteria.timeRange.start, criteria.timeRange.end)
}

/**
 * コメントイベント以外のおみくじ箱 criteria 判定。
 * コメント・ユーザー情報を持たないイベントでは、時間帯とサーバー接続だけを評価する。
 * 既知のコメント系条件は無視し、未知の条件は安全のため不成立とする。
 */
export function checkNonCommentCriteriaTriggers(criteria: CriteriaThresholdType, isServerConnected = false): boolean {
  return criteria.conditions.every((condition) => {
    if (condition === 'server') return checkServer(criteria.server, isServerConnected)
    if (condition === 'timeRange') return checkTimeRange(criteria.timeRange.start, criteria.timeRange.end)
    return isCommentOnlyCondition(condition)
  })
}
