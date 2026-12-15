// src/generator/stores/RecentComments/RecentCommentsManager.ts
import { shallowReactive } from 'vue'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { USER_COMMENT_HISTORY_LIMIT } from '@/types/ui/comment/UserCommentSchema'

export type NewCommentsListener = (comments: OmikenCommentType[]) => void

/**
 * 受信した直近コメントを保持する。
 * 全コメント表示UIが、コメント購読を増やさずに履歴と新着の両方を読めるようにするための受け皿。
 * 独自のフィルターはせず、受信したコメントをそのまま保持する。
 *
 * 最初に受け取った分は履歴として扱い、新着リスナーへは渡さない。
 * これにより、画面を開いた直後に過去コメントでゲーム等が動くことを防ぐ。
 */
export class RecentCommentsManager {
  private readonly state = shallowReactive<{ comments: OmikenCommentType[] }>({ comments: [] })
  private readonly listeners = new Set<NewCommentsListener>()
  private historyLoaded = false

  add(comments: readonly OmikenCommentType[]): void {
    const knownIds = new Set(this.state.comments.map((comment) => comment.id))
    const byId = new Map(this.state.comments.map((comment) => [comment.id, comment]))
    const newComments: OmikenCommentType[] = []

    for (const comment of comments) {
      if (!knownIds.has(comment.id)) {
        knownIds.add(comment.id)
        newComments.push(comment)
      }
      byId.set(comment.id, comment)
    }

    if (comments.length > 0) {
      this.state.comments = [...byId.values()]
        .sort((a, b) => a.timestamp - b.timestamp)
        .slice(-USER_COMMENT_HISTORY_LIMIT)
    }

    if (!this.historyLoaded) {
      this.historyLoaded = true
      return
    }
    if (newComments.length === 0) return
    for (const listener of this.listeners) listener(newComments)
  }

  /** 履歴読み込み後に届いた新着コメントだけを受け取る。戻り値で購読を解除する */
  subscribeNew(listener: NewCommentsListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }

  getAll(): OmikenCommentType[] {
    return this.state.comments
  }

  reset(): void {
    this.state.comments = []
    this.historyLoaded = false
  }
}
