// server/core/utils/scoreRecordSnapshot.ts
// 「得点・チームの記録」に固定する内容を作る純粋関数
import type {
  ScoreRecordTeamNamesType,
  ScoreRecordUserType,
  TeamScoresType,
  TeamSettingsType,
  UserListItemType,
  UserStatsControlType,
} from '@/types/api'
import { defaultTeamName } from '@/types/api'
import { daisyUIColor, type DaisyUIColorType } from '@/types/core'

/**
 * 記録するユーザー: チームに所属している、または得点があるユーザーだけ
 * - ユーザーリストにいる人に加えて、リストにいない人 (「ユーザーを空にする」のあと・まだコメントしていない人) も、
 *   操作結果に得点かチームがあれば含める。記録のあとの得点リセットは全員が対象なので、載せないと得点が記録されないまま消えるため
 * - リストにいない人は操作結果に保存した表示情報を使う。削除済みの手動ユーザーは含めない
 */
export function buildRecordUsers(
  list: readonly UserListItemType[],
  controls: ReadonlyMap<string, UserStatsControlType>
): ScoreRecordUserType[] {
  const users: ScoreRecordUserType[] = []
  const listed = new Set<string>()
  for (const user of list) {
    listed.add(user.userId)
    if (user.score === 0 && user.team === null) continue
    users.push({
      userId: user.userId,
      userName: user.userName,
      profileImage: user.profileImage,
      score: user.score,
      team: user.team,
    })
  }
  for (const [userId, control] of controls) {
    if (listed.has(userId) || control.isRemoved) continue
    const score = control.score ?? 0
    const team = control.team ?? null
    if (score === 0 && team === null) continue
    users.push({
      userId,
      userName: control.userName ?? '',
      profileImage: control.profileImage ?? '',
      score,
      team,
    })
  }
  return users
}

/** 色ごとのチーム名。既定名も含め、記録時点の名前をすべて保存する */
export function buildRecordTeamNames(names: TeamSettingsType['teamNames']): ScoreRecordTeamNamesType {
  return Object.fromEntries(daisyUIColor.map((team) => [team, names[team] ?? defaultTeamName(team)])) as Record<
    DaisyUIColorType,
    string
  >
}

/** 0 のチームを除いたチーム得点 */
export function buildRecordTeamScores(teamScores: TeamScoresType): TeamScoresType {
  return Object.fromEntries(Object.entries(teamScores).filter(([, score]) => score !== 0 && score !== undefined))
}
