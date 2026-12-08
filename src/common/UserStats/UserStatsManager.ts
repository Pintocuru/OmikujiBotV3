// src/common/UserStats/UserStatsManager.ts
// コメント由来の名簿 (UserStatsEntry) を管理するクラス。
// 操作結果 (score / team / order / pinned / tags / badges) は持たない。保存されるのは
// UserStatsControlSchema (サーバー) で、Manager のレコードは保存形式でも合成ビュー (UserStatsRecord) でもない。
// 操作結果との合成は、generator 側では UserStatsControlSync、サーバー側では buildUserList が担う。
import { UserStatsEntry } from '@/types/api'
import { OmikenCommentType } from '@/types/OmikenComment'

type StatsEventListener = (record: UserStatsEntry) => void

/** 最新コメント本文として保持する最大文字数 (表示は1行に省略するため、全文は持たない) */
export const LAST_COMMENT_MAX_LENGTH = 500

/**
 * 配信全体のユーザー名簿を管理するクラス
 * コメント受信のたびに更新され、コメント由来の値とプラットフォーム情報を保持する
 */
export class UserStatsManager {
  private readonly listeners = new Set<StatsEventListener>()

  /**
   * @param stats 記録の保存先。既定は普通の Map (サーバー側はこれ。Vue に依存しない)。
   *   画面から変更を追跡したい generator は、shallowReactive(new Map()) を渡す。
   *   記録は更新のたびに新しいオブジェクトで差し替えるので、shallow で足りる。
   */
  constructor(private readonly stats: Map<string, UserStatsEntry> = new Map()) {}

  // コメントを受け取った時に呼び出す
  recordComment(omiken: OmikenCommentType): UserStatsEntry {
    const { userId, userName, profileImage, timestamp, accessLevel, platformBadges } = omiken
    const { tc, no } = omiken.meta
    const giftPrice = omiken.giftPrice ?? 0
    // 最新コメント本文は表示用に保持する。長すぎる本文でメモリを圧迫しないよう、先頭で切る
    const lastComment = omiken.comment.slice(0, LAST_COMMENT_MAX_LENGTH)

    const existing = this.stats.get(userId)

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
      : {
          userId,
          userName,
          profileImage,
          timestamp,
          tc,
          no,
          isSyoken: tc === 1,
          giftPrice,
          lastVisit: timestamp,
          lastComment,
          platformBadges,
          platformAccessLevel: accessLevel,
        }

    this.stats.set(userId, record)
    this.notifyListeners(record)

    return record
  }

  // 記録をそのまま登録する (開発用のダミーユーザーなど。通常はコメントから recordComment で作る)
  upsert(record: UserStatsEntry): void {
    this.stats.set(record.userId, record)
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
  update(userId: string, patch: Partial<UserStatsEntry>): UserStatsEntry | null {
    const existing = this.stats.get(userId)
    if (!existing) return null
    const updated = { ...existing, ...patch }
    this.stats.set(userId, updated)
    return updated
  }

  // 指定ユーザーを削除 (手動で追加したユーザーを消すときなど)
  remove(userId: string): boolean {
    return this.stats.delete(userId)
  }

  // セッションリセット
  reset(): void {
    this.stats.clear()
  }

  // コメントで記録が作られた・更新されたときのリスナーを登録（解除用関数を返す。UserStatsControlSync が使う）
  // 画面の再描画に使う必要はない (保存先がリアクティブなので、get / getAll / getUniqueCount を computed で読めばよい)
  onUpdate(listener: StatsEventListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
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
}
