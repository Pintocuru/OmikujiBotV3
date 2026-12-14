// src/generator/stores/RecentComments/RecentCommentsManager.ts
import { shallowReactive } from 'vue'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { USER_COMMENT_HISTORY_LIMIT } from '@/types/ui/comment/UserCommentSchema'

/**
 * 受信した直近コメントを保持する。
 * 全コメント表示UIが、コメント購読を増やさずに履歴と新着の両方を読めるようにするための受け皿。
 * 独自のフィルターはせず、受信したコメントをそのまま保持する。
 */
export class RecentCommentsManager {
  private readonly state = shallowReactive<{ comments: OmikenCommentType[] }>({ comments: [] })

  add(comments: readonly OmikenCommentType[]): void {
    if (comments.length === 0) return
    const byId = new Map(this.state.comments.map((comment) => [comment.id, comment]))
    for (const comment of comments) byId.set(comment.id, comment)
    this.state.comments = [...byId.values()]
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-USER_COMMENT_HISTORY_LIMIT)
  }

  getAll(): OmikenCommentType[] {
    return this.state.comments
  }

  reset(): void {
    this.state.comments = []
  }
}
