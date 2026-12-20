// src/common/UserStats/UserStatsManager.ts
// コメント由来の名簿 (UserStatsEntry) を管理するクラス。
// 操作結果 (score / team / tags / badges) は持たない。保存されるのは
// UserStatsControlSchema (サーバー) で、Manager のレコードは保存形式でも合成ビュー (UserStatsRecord) でもない。
// 操作結果との合成は、generator 側では UserStatsControlSync、サーバー側では buildUserList が担う。
import { UserStatsEntry } from '@/types/api'
import { OmikenCommentType } from '@/types/OmikenComment'

type StatsEventListener = (record: UserStatsEntry) => void
type StatsRemoveListener = (userId: string) => void

/** 最新コメント本文として保持する最大文字数 (表示は1行に省略するため、全文は持たない) */
export const LAST_COMMENT_MAX_LENGTH = 500

/** 最新コメント本文を上限で切る (絵文字などのサロゲートペアを、途中で割らない) */
const truncateComment = (comment: string): string => {
  if (comment.length <= LAST_COMMENT_MAX_LENGTH) return comment
  const cut = comment.slice(0, LAST_COMMENT_MAX_LENGTH)
  const last = cut.charCodeAt(cut.length - 1)
  return last >= 0xd800 && last <= 0xdbff ? cut.slice(0, -1) : cut
}

/** 記録済みコメントの ID を覚えておく件数の上限 */
const SEEN_COMMENT_ID_MAX = 1000

/**
 * 配信全体のユーザー名簿を管理するクラス
 * コメント受信のたびに更新され、コメント由来の値とプラットフォーム情報を保持する
 */
export class UserStatsManager {
  private readonly listeners = new Set<StatsEventListener>()
  private readonly removeListeners = new Set<StatsRemoveListener>()
  /** 記録済みコメントの ID (再送で二重に数えないため。直近分だけ覚える) */
  private readonly seenCommentIds = new Set<string>()

  /**
   * @param stats 記録の保存先。既定は普通の Map (サーバー側はこれ。Vue に依存しない)。
   *   画面から変更を追跡したい generator は、shallowReactive(new Map()) を渡す。
   *   記録は更新のたびに新しいオブジェクトで差し替えるので、shallow で足りる。
   */
  constructor(private readonly stats: Map<string, UserStatsEntry> = new Map()) {}

  /** このコメントを記録済みか (サーバー側で活動記録も合わせて止める判定に使う) */
  hasRecordedComment(commentId: string): boolean {
    return this.seenCommentIds.has(commentId)
  }

  // コメントを受け取った時に呼び出す
  recordComment(omiken: OmikenCommentType): UserStatsEntry {
    const { userId, userName, profileImage, timestamp, accessLevel, platformBadges } = omiken
    const giftPrice = omiken.giftPrice ?? 0
    // 最新コメント本文は表示用に保持する。長すぎる本文でメモリを圧迫しないよう、先頭で切る
    const lastComment = truncateComment(omiken.comment ?? '')

    const existing = this.stats.get(userId)

    // 再送されたコメントは数え直さない (ギフト金額の二重計上も防ぐ)
    if (existing && this.seenCommentIds.has(omiken.id)) return existing
    this.rememberCommentId(omiken.id)

    // meta の回数が欠ける経路では、観測した分だけ自前で数える (0 で上書きしない)
    const tc = omiken.meta.tc > 0 ? omiken.meta.tc : (existing?.tc ?? 0) + 1
    const no = omiken.meta.no > 0 ? omiken.meta.no : (existing?.no ?? 0) + 1

    const record: UserStatsEntry = existing
      ? {
          ...existing,
          tc,
          no,
          timestamp,
          userName,
          profileImage,
          giftPrice: existing.giftPrice + giftPrice,
          lastVisit: timestamp,
          lastComment,
          platformBadges,
          platformAccessLevel: accessLevel,
        }
      : this.createRecord(omiken, { tc, no, giftPrice, lastComment })

    this.stats.set(userId, record)
    this.notifyListeners(record)

    return record
  }

  /** 名簿に無いユーザーの記録を作る。初見は、回数の出所が meta / userData のときだけ立てる (自前カウントの 1 は観測初回でしかないため) */
  private createRecord(
    omiken: OmikenCommentType,
    counts: { tc: number; no: number; giftPrice: number; lastComment: string }
  ): UserStatsEntry {
    const { userId, userName, profileImage, timestamp, accessLevel, platformBadges } = omiken
    return {
      userId,
      userName,
      profileImage,
      timestamp,
      tc: counts.tc,
      no: counts.no,
      isSyoken: omiken.meta.tc === 1,
      giftPrice: counts.giftPrice,
      lastVisit: timestamp,
      lastComment: counts.lastComment,
      platformBadges,
      platformAccessLevel: accessLevel,
    }
  }

  private rememberCommentId(commentId: string): void {
    this.seenCommentIds.add(commentId)
    while (this.seenCommentIds.size > SEEN_COMMENT_ID_MAX) {
      const oldest = this.seenCommentIds.values().next().value
      if (oldest === undefined) break
      this.seenCommentIds.delete(oldest)
    }
  }

  // 記録をそのまま登録する (開発用のダミーユーザー、サーバー名簿の取り込みなど。通常はコメントから recordComment で作る)
  upsert(record: UserStatsEntry): void {
    this.stats.set(record.userId, record)
    this.notifyListeners(record)
  }

  // 指定ユーザーの名簿を取得
  get(userId: string): UserStatsEntry | null {
    return this.stats.get(userId) ?? null
  }

  // 全ユーザーの名簿を取得
  getAll(): UserStatsEntry[] {
    return Array.from(this.stats.values())
  }

  // ユーザー数取得
  getUniqueCount(): number {
    return this.stats.size
  }

  // 名簿の部分更新 (コメント由来の値の修正用。操作結果の反映には使わない)
  // userId は記録のキーなので変えられない (変えるときは、remove して upsert する)
  update(userId: string, patch: Partial<Omit<UserStatsEntry, 'userId'>>): UserStatsEntry | null {
    const existing = this.stats.get(userId)
    if (!existing) return null
    const updated: UserStatsEntry = { ...existing, ...patch, userId }
    this.stats.set(userId, updated)
    this.notifyListeners(updated)
    return updated
  }

  // 指定ユーザーを削除 (手動で追加したユーザーを消すときなど)
  remove(userId: string): boolean {
    const removed = this.stats.delete(userId)
    if (removed) this.notifyRemoved(userId)
    return removed
  }

  // セッションリセット (名簿のユーザーは、1 人ずつ削除として通知する)
  reset(): void {
    const userIds = Array.from(this.stats.keys())
    this.stats.clear()
    this.seenCommentIds.clear()
    for (const userId of userIds) this.notifyRemoved(userId)
  }

  // 記録が作られた・更新されたとき (コメント・upsert・update) のリスナーを登録（解除用関数を返す。UserStatsControlSync が使う）
  // 画面の再描画に使う必要はない (保存先がリアクティブなので、get / getAll / getUniqueCount を computed で読めばよい)
  onUpdate(listener: StatsEventListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  // 記録が削除されたとき (remove・reset) のリスナーを登録（解除用関数を返す）
  onRemove(listener: StatsRemoveListener): () => void {
    this.removeListeners.add(listener)
    return () => {
      this.removeListeners.delete(listener)
    }
  }

  private notifyListeners(record: UserStatsEntry): void {
    // 1 つの購読者の失敗で、他の購読者への通知と、コメントの記録を止めない
    this.listeners.forEach((l) => {
      try {
        l(record)
      } catch (error) {
        console.error('[UserStatsManager] 更新通知の購読者でエラー:', error)
      }
    })
  }

  private notifyRemoved(userId: string): void {
    this.removeListeners.forEach((l) => {
      try {
        l(userId)
      } catch (error) {
        console.error('[UserStatsManager] 削除通知の購読者でエラー:', error)
      }
    })
  }
}
