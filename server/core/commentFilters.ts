// server/core/commentFilters.ts
// コメントフィルタールールの汎用エンジン
//
// プラグインは商品固有の条件・動作を持たない。商品側の画面 (console など) が
// API でルールをデータとして渡し、開いている間だけ有効化する。
// - 所有者キーごとに保持し、同じ所有者の登録は上書き、空のルールで解除する
// - 有効期間 (TTL) を過ぎたら失効する。画面はハートビートで送り直す。
//   画面を閉じれば送り直しが止まり、ルールは自動で消える
// - 保存はしない (サーバー再起動で空に戻る)
//
// 以前あった「Product 側コードがフィルター関数を登録する」フックは廃止した。
// Product コードも共通プラグインに同梱され全員に配られるため、
// 商品固有仕様が全商品に入ってしまうため。
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { CommentFilterRuleType } from '@/types/api'
import { getUserStatsTag } from '@server/core/services/userStatsStore'

/** ルールの有効期間。画面側のハートビート間隔 (5秒想定) より十分長く取る */
export const COMMENT_FILTER_RULE_TTL_MS = 15_000

interface OwnerRules {
  rules: CommentFilterRuleType[]
  expiresAt: number
}

const owners = new Map<string, OwnerRules>()

/**
 * 所有者のルールを設定する (上書き)。空のルールは解除。
 * 戻り値は失効時刻 (解除時は null)。
 */
export function setCommentFilterRules(
  owner: string,
  rules: CommentFilterRuleType[],
  now: number = Date.now()
): number | null {
  if (rules.length === 0) {
    owners.delete(owner)
    return null
  }
  const expiresAt = now + COMMENT_FILTER_RULE_TTL_MS
  owners.set(owner, { rules, expiresAt })
  return expiresAt
}

/** 有効なルールを、所有者の登録順に返す。失効した所有者はここで掃除する */
function activeRules(now: number): CommentFilterRuleType[] {
  const rules: CommentFilterRuleType[] = []
  for (const [owner, entry] of owners) {
    if (entry.expiresAt <= now) {
      owners.delete(owner)
      continue
    }
    rules.push(...entry.rules)
  }
  return rules
}

/**
 * 有効なルールを順に適用する。
 * - 条件 (タグ値の一致) に当たったルールの動作を実行する
 * - hide に当たったら false を返し、後続ルールは実行しない
 * - renameFromTag は、指定タグの値があれば表示名を差し替える (無ければ元の名前)
 */
export async function runCommentFilters(
  comment: Comment,
  omiken: OmikenCommentType,
  now: number = Date.now()
): Promise<Comment | false> {
  const rules = activeRules(now)
  if (rules.length === 0) return comment

  // 同じタグキーを何度も読まない
  const tagCache = new Map<string, Promise<string | undefined>>()
  const getTag = (key: string): Promise<string | undefined> => {
    let cached = tagCache.get(key)
    if (!cached) {
      cached = getUserStatsTag(omiken.userId, key)
      tagCache.set(key, cached)
    }
    return cached
  }

  for (const rule of rules) {
    if ((await getTag(rule.when.tagKey)) !== rule.when.equals) continue
    if (rule.action.type === 'hide') return false
    if (rule.action.type === 'renameFromTag') {
      const name = await getTag(rule.action.tagKey)
      if (name) {
        comment.data.name = name
        comment.data.displayName = name
        comment.data.nickname = name
      }
    }
  }
  return comment
}

/** テスト用: 全所有者のルールを消す */
export function clearCommentFilters(): void {
  owners.clear()
}
