// src/ui/comment/UserComment/scripts/userCommentEntries.ts
import type { BotMessageBubbleType } from '@/types/generator'
import type { UserCommentType } from '@/types/ui/comment/UserCommentSchema'
import { resolveCommentName, resolveCommentTitle } from './userCommentName'

export type UserCommentEntry = {
  id: string
  name: string
  title: string
  comment: string
  reply: string
}
export type UserCommentUser = { title: string }
export type UserCommentSettings = Pick<UserCommentType, 'maxItems' | 'nameMode'>

export function buildEntries(
  messages: BotMessageBubbleType[],
  settings: UserCommentSettings,
  lookup: (userId: string) => UserCommentUser | null = () => null
): UserCommentEntry[] {
  return messages
    .flatMap((message) => (message.origin ? [{ message, origin: message.origin }] : []))
    .slice(-settings.maxItems)
    .map(({ message, origin }) => ({
      id: message.id,
      name: resolveCommentName(origin, settings.nameMode),
      title: resolveCommentTitle(lookup(origin.userId)?.title),
      comment: origin.comment,
      reply: message.bubble.message,
    }))
}
