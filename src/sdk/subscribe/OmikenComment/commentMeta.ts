// src/sdk/subscribe/OmikenComment/commentMeta.ts
import type { z } from 'zod'
import type { CommentMetaSchema } from '@/types/OmikenComment'
import type { BaseCommentMeta } from '@onecomme.com/onesdk/types/Comment'
import type { UserNameData } from '@onecomme.com/onesdk/types/UserData'

// 検証前(スキーマの input)の型
type CommentMetaInput = z.input<typeof CommentMetaSchema>

// 定数
const DAY_7_MS = 7 * 24 * 60 * 60 * 1000

/**
 * メタ情報を作成(検証は OmikenCommentSchema 側で行う)
 */
export function createMeta(
  isExternal: boolean,
  meta?: BaseCommentMeta,
  userData?: UserNameData | null,
  timestamp?: number
): CommentMetaInput {
  // プラグインの filterComment 時点では、わんコメは回数の meta を付けていない
  // (filterComment が false を返すとコメントは破棄されカウントもされないため、回数はまだ未決定)。
  // 総合数は userData.tc (今回のコメントを反映する前の値) + 1 で補う。
  // 枠内数 (no) と枠の総数 (lc) はこの時点では決まらないため、記録側で数える (欠落時は 0)
  const tc = meta?.tc && meta.tc > 0 ? meta.tc : userData ? userData.tc + 1 : 0
  return {
    no: meta?.no ?? 0,
    tc,
    lc: meta?.lc ?? 0,
    isAgain: isAgainOf(meta, userData, timestamp),
    isExternal,
  }
}

/** 7 日以降のコメントかどうか。meta の interval がなければ、前回コメント時刻 (userData.lcts) との差で判定する */
function isAgainOf(meta?: BaseCommentMeta, userData?: UserNameData | null, timestamp?: number): boolean {
  if (meta?.interval != null) return meta.interval > DAY_7_MS
  if (!userData?.lcts || timestamp == null) return false
  const last = Date.parse(userData.lcts)
  return Number.isFinite(last) && timestamp - last > DAY_7_MS
}

/**
 * コメントテスター用のメタ情報を作成
 */
export function createTestMeta(isFirstTime?: boolean, meta?: BaseCommentMeta): CommentMetaInput {
  return {
    no: !isFirstTime && meta?.tc === 2 ? 1 : randomInRange(3, 1000),
    tc: isFirstTime && meta?.tc === 1 ? 1 : randomInRange(6, 5000),
    lc: meta?.lc ?? 0,
    isAgain: Boolean(isFirstTime) && meta?.tc === 2,
    isExternal: true,
  }
}

function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}
