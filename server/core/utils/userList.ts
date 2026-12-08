// server/core/utils/userList.ts
// ユーザーリスト (load-users) を作る純粋関数
import type { UserListItemType, UserStatsControlType, UserStatsEntry } from '@/types/api'
import type { StreamActivity } from '@server/core/services/streamActivityService'

/**
 * コメント由来のユーザー + 手動ユーザー に、操作結果 (score / team / order / pinned / tags / title / badges) を合わせる
 * - 並びは、最後のコメントが新しい順 (手動ユーザーは最後)。LiveConsole 側で並べ替えて使う
 * - 操作結果がないユーザーは、score 0 / team なし。コメント由来の score は使わない (サーバーの操作結果が正)
 * - 削除済み (isRemoved) の手動ユーザーは含めない
 * - 枠ごとの活動 (この枠でのコメント数・ギフト金額) は、活動マップから合わせる。マップにないユーザー (手動ユーザーなど) は 0
 */
export function buildUserList(
  commentUsers: UserStatsEntry[],
  controls: ReadonlyMap<string, UserStatsControlType>,
  activity: ReadonlyMap<string, StreamActivity>
): UserListItemType[] {
  const fromComments: UserListItemType[] = commentUsers.map((user) => {
    const control = controls.get(user.userId)
    return {
      userId: user.userId,
      userName: user.userName,
      profileImage: user.profileImage ?? '',
      isManual: false,
      commentCount: user.tc,
      streamCommentCount: activity.get(user.userId)?.no ?? 0,
      giftPrice: activity.get(user.userId)?.giftPrice ?? 0,
      lastCommentAt: user.lastVisit,
      lastComment: user.lastComment,
      score: control?.score ?? 0,
      team: control?.team ?? null,
      order: control?.order || null, // 0 は席順なし
      pinned: control?.pinned ?? false,
      tags: control?.tags ?? {},
      title: control?.title ?? '',
      badges: control?.badges ?? [],
      platformBadges: user.platformBadges,
      platformAccessLevel: user.platformAccessLevel,
    }
  })
  fromComments.sort((a, b) => b.lastCommentAt - a.lastCommentAt)

  const commented = new Set(commentUsers.map((u) => u.userId))
  const manual: UserListItemType[] = []
  for (const [userId, control] of controls) {
    if (!control.isManual || control.isRemoved || commented.has(userId)) continue
    manual.push({
      userId,
      userName: control.userName ?? userId,
      profileImage: '',
      isManual: true,
      commentCount: 0,
      streamCommentCount: 0,
      giftPrice: 0,
      lastCommentAt: 0,
      lastComment: '',
      score: control.score ?? 0,
      team: control.team ?? null,
      order: control.order || null, // 0 は席順なし
      pinned: control.pinned ?? false,
      tags: control.tags ?? {},
      title: control.title ?? '',
      badges: control.badges ?? [],
      platformBadges: [],
      platformAccessLevel: 'basic',
    })
  }
  manual.sort((a, b) => a.userName.localeCompare(b.userName, 'ja'))

  return [...fromComments, ...manual]
}
