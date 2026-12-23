// server/core/commentFilters.ts
// Product が登録するコメントフィルターの汎用フック。
// 本体は商品固有の加工を持たず、登録されたフィルターを登録順に実行するだけ。
// フィルターは comment.data.comment の書き換え (改ざん)、data.speechText の空文字化
// (表示は残して読み上げだけ止める)、false の返却 (コメントを弾く) のいずれもできる。
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { getUserStatsTag } from '@server/core/handlers/userStatsHandler'

export interface CommentFilterContext {
  /** 変換済みコメント。userId は正規化済みで、名簿記録と同じ ID */
  omiken: OmikenCommentType
  /** このユーザーのタグ値。タグが無い・空白のときは undefined */
  getTag: (key: string) => Promise<string | undefined>
}

export type CommentFilter = (
  comment: Comment,
  context: CommentFilterContext
) => Promise<Comment | false | void> | Comment | false | void

const filters: CommentFilter[] = []

/** 同じフィルター関数の二重登録は無視する */
export function registerCommentFilter(filter: CommentFilter): void {
  if (!filters.includes(filter)) filters.push(filter)
}

let productRegistered = false

/**
 * Product 側の登録関数を一度だけ呼ぶ。
 * plugin.ts が products/ の登録関数を渡す。Product が無いビルドでは空配列になる。
 */
export function registerProductCommentFiltersOnce(registers: Array<(() => void) | undefined>): void {
  if (productRegistered) return
  productRegistered = true
  for (const register of registers) register?.()
}

/**
 * 登録済みフィルターを登録順に実行する。
 * - false が返ったら打ち切って false を返す
 * - 例外を投げたフィルターは、その加工 (data.comment / data.speechText) を取り消して次へ進む。
 *   コメント処理自体は止めない
 */
export async function runCommentFilters(comment: Comment, omiken: OmikenCommentType): Promise<Comment | false> {
  const context: CommentFilterContext = {
    omiken,
    getTag: (key) => getUserStatsTag(omiken.userId, key),
  }

  let current = comment
  for (const filter of filters) {
    const before = { comment: current.data.comment, speechText: current.data.speechText }
    try {
      const result = await filter(current, context)
      if (result === false) return false
      if (result) current = result
    } catch (error) {
      console.error('Comment filter failed, skipping it:', error)
      current.data.comment = before.comment
      current.data.speechText = before.speechText
    }
  }
  return current
}

/** テスト用: 登録済みフィルターと Product 登録済みフラグを消す */
export function clearCommentFilters(): void {
  filters.length = 0
  productRegistered = false
}
