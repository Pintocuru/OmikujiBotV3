// src/ui/comment/UserComment/scripts/userCommentEntries.ts
import type { BotMessageType } from '@/types/generator'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { USER_COMMENT_HISTORY_LIMIT } from '@/types/ui/comment/UserCommentSchema'
import { resolveCommentName, resolveCommentTags, resolveCommentTitle } from './userCommentName'

export type UserCommentEntry = {
  id: string
  name: string
  profileImage: string
  title: string
  tags: string[]
  comment: string
  reply: string
}
export type UserCommentUser = {
  title: string
  tags: Record<string, string>
}

type LookupUser = (userId: string) => UserCommentUser | null

const noUser: LookupUser = () => null

/** BOTが反応したコメントと結果のペアを、古い順に返す(standard用) */
export function buildEntries(
  messages: BotMessageType[],
  tagKeys: readonly string[] = [],
  lookup: LookupUser = noUser
): UserCommentEntry[] {
  return messages
    .flatMap((message) => (message.origin ? [{ message, origin: message.origin }] : []))
    .slice(-USER_COMMENT_HISTORY_LIMIT)
    .map(({ message, origin }) => {
      const user = lookup(origin.userId)
      return {
        id: message.id,
        name: resolveCommentName(origin),
        profileImage: origin.profileImage,
        title: resolveCommentTitle(user?.title),
        tags: resolveCommentTags(tagKeys, user?.tags),
        comment: origin.comment,
        reply: String(message.slots?.reply ?? ''),
      }
    })
}

/** 受信した全コメントを、新しい順に返す(全コメント表示用) */
export function buildAllCommentEntries(
  comments: readonly OmikenCommentType[],
  tagKeys: readonly string[] = [],
  lookup: LookupUser = noUser
): UserCommentEntry[] {
  return comments
    .slice(-USER_COMMENT_HISTORY_LIMIT)
    .reverse()
    .map((comment) => {
      const user = lookup(comment.userId)
      return {
        id: comment.id,
        name: resolveCommentName(comment),
        profileImage: comment.profileImage,
        // 全コメント表示では二つ名を出さない
        title: '',
        tags: resolveCommentTags(tagKeys, user?.tags),
        comment: comment.comment,
        reply: '',
      }
    })
}
