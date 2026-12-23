// server/core/services/userStatsStore.ts
// ユーザー統計の保存ファイルと、メモリ上の状態を持つ。変更する側は USER_STATS_LOCK_KEY の lock 内で getState → commit する
import { z } from 'zod'
import { loadFile, saveFile, moveFile } from '@server/core/services/fileSystemService'
import { FILE_NAME } from '@server/core/constants'
import {
  TeamScoresSchema,
  TeamScoresType,
  UserStatsControlSchema,
  UserStatsControlType,
  WinnerSchema,
  WinnerType,
} from '@/types/api'

export const USER_STATS_LOCK_KEY = 'user-stats'

/**
 * 保存ファイル (server/data/userStats.json) の形
 * - revision: 変更のたびに +1 される通し番号
 * - baseRevision: 最後にリセットされたときの revision。これより古い since は差分で渡せない
 * - teamScores: チーム自体の得点 (ユーザーに依らない)。古いファイルにはないので、なければ空
 * - winner: 優勝状態 (配信者の宣言。古いファイルにはないので、なければ null)
 */
const UserStatsFileSchema = z.object({
  revision: z.number(),
  baseRevision: z.number(),
  users: z.record(z.string(), UserStatsControlSchema),
  teamScores: TeamScoresSchema.default({}),
  winner: WinnerSchema.nullable().default(null),
})

export interface StoreState {
  revision: number
  baseRevision: number
  users: Map<string, UserStatsControlType> // userId をキーに使うので、プロトタイプの影響を受けない Map で持つ
  teamScores: TeamScoresType
  winner: WinnerType | null
}

let cache: StoreState | null = null
let loading: Promise<StoreState> | null = null

/**
 * 現在の状態を返す。初回の読み込みは 1 つにまとめる
 * (lock の外から同時に呼ばれても、古い読み込み結果が、保存後の cache を上書きしないようにする)
 */
export function getState(): Promise<StoreState> {
  if (cache) return Promise.resolve(cache)
  loading ??= readState()
    .then((state) => (cache = state))
    .finally(() => (loading = null))
  return loading
}

async function readState(): Promise<StoreState> {
  try {
    const file = UserStatsFileSchema.parse(await loadFile('data', FILE_NAME.userStats))
    return {
      revision: file.revision,
      baseRevision: file.baseRevision,
      users: new Map(Object.entries(file.users)),
      teamScores: file.teamScores,
      winner: file.winner,
    }
  } catch (error: any) {
    if (error?.code !== 'ENOENT') await backupUnreadableFile(error)
    return { revision: 0, baseRevision: 0, users: new Map(), teamScores: {}, winner: null }
  }
}

/**
 * 読めないファイルは、次の保存で上書きされて消えないよう、別名に退避してから空で始める
 * (配信中に止まらないことを優先する。退避できなかったときも、続行はする)
 */
async function backupUnreadableFile(cause: unknown): Promise<void> {
  const backupName = FILE_NAME.userStats.replace(/\.json$/, `.corrupt-${Date.now()}.json`)
  console.error(`User stats file is unreadable, backing up to ${backupName} and starting empty:`, cause)
  try {
    await moveFile('data', FILE_NAME.userStats, backupName)
  } catch (error) {
    console.error('Failed to back up unreadable user stats file:', error)
  }
}

/**
 * 保存に成功したら cache を差し替える (保存に失敗したときに、メモリだけ進まないようにする)
 */
export async function commit(next: StoreState): Promise<void> {
  const file = {
    revision: next.revision,
    baseRevision: next.baseRevision,
    users: Object.fromEntries(next.users),
    teamScores: next.teamScores,
    winner: next.winner,
  }
  await saveFile('data', FILE_NAME.userStats, JSON.stringify(file))
  cache = next
}

/**
 * 指定ユーザーのタグ値を1件読む (コメントフィルター用)。
 * タグが無い・空文字のときは undefined。読み込みに失敗しても例外は投げない。
 */
export async function getUserStatsTag(userId: string, key: string): Promise<string | undefined> {
  try {
    const state = await getState()
    const value = state.users.get(userId)?.tags?.[key]
    return value ? value : undefined
  } catch (error) {
    console.error('Failed to read user tag:', error)
    return undefined
  }
}
