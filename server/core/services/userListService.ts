// server/core/services/userListService.ts
// コメント由来のユーザーリスト。プラグイン (わんコメ) が受け取ったコメントから作る。
// generator と同じ UserStatsManager を、サーバー側にも1つ持つ (generator がなくても LiveConsole が使えるようにするため)。
// Manager が持つのはコメント由来の名簿 (UserStatsEntry) だけ。操作結果との合成は buildUserList が行う。
import { UserStatsManager } from '@/common/UserStats/UserStatsManager'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { POST_SETTINGS } from '@/sdk/PostSettings'
import { UserStatsEntrySchema } from '@/types/api'
import type { UserStatsEntry, UserStatsRecord } from '@/types/api'
import { recordStreamActivity, seedStreamActivity } from '@server/core/services/streamActivityService'

const manager = new UserStatsManager()

/** コメントを1件記録する (プラグインの filterComment から呼ぶ) */
export function recordUserComment(omiken: OmikenCommentType): void {
  if (omiken.userId === POST_SETTINGS.botUserId) return // OmikujiBot 自身のコメントは、ユーザーとして数えない (generator と同じ)
  if (manager.hasRecordedComment(omiken.id)) return // 再送されたコメントは、名簿も活動も数え直さない
  manager.recordComment(omiken)
  recordStreamActivity(omiken) // 枠ごとのコメント数・ギフト金額 (名簿とは別に持つ。更新はこの経路だけ)
}

/** コメント由来のユーザーを全件取得 */
export function getCommentUsers(): UserStatsEntry[] {
  return manager.getAll()
}

/**
 * コメント由来のユーザーを空にする (わんコメの「クリア」時など)
 * 手動の操作結果 (score / team / order) と、手動で追加したユーザーは残す
 * 枠ごとの活動 (コメント数・ギフト金額) は消さない (枠の開始までは保持する。再びコメントしたユーザーは、その枠の値を持ったまま戻る)
 */
export function resetCommentUsers(): void {
  manager.reset()
}

/** 開発用のダミーユーザーを登録する (わんコメがない Express の開発サーバー用) */
export function seedCommentUsers(users: UserStatsRecord[]): void {
  // 名簿にはコメント由来の値だけを載せる (score などの操作結果は buildUserList が操作結果から合わせる。ダミーの値は使わない)
  for (const user of users) manager.upsert(UserStatsEntrySchema.parse(user))
  seedStreamActivity(users) // 枠ごとのコメント数・ギフト金額も、ダミーの値で表示確認できるようにする
}
