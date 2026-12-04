// server/core/services/streamActivityDemo.ts
// 開発サーバー専用: 活動の記録 (閲覧画面) の確認用に、複数の枠のダミーを保存する
// 開発サーバーにはわんコメがなく、枠は起動時の1つだけなので、過去の配信ぶんは保存済みファイルとして用意する。
// 閲覧 API には書き込みがないため、アクションは増やさず、起動時にファイルとして書く。
import type { UserStatsRecord } from '@/types/api'
import { DIR_NAME } from '@server/core/constants'
import * as fileSystem from './fileSystemService'
import { streamActivityFileStore, type StreamActivity, type StreamActivityMap } from './streamActivityService'
import { createStreamId } from '@server/core/utils/streamId'

/** ダミーの枠の定義: 何日前の何時に始まった配信で、何人がコメントしたか */
const DEMO_STREAMS = [
  { daysAgo: 1, hour: 21, userCount: 12 },
  { daysAgo: 3, hour: 20, userCount: 20 },
  { daysAgo: 7, hour: 22, userCount: 28 },
] as const

export interface DemoStreamActivity {
  streamId: string
  users: StreamActivityMap
}

/**
 * ダミーの枠を作る (純粋関数。rand を渡すと結果を固定できる)
 * - ユーザーは users の先頭から。no (その枠のコメント数) は、tc (総数) を超えない
 * - いちばん古い枠の先頭ユーザーは、名前・アイコンを保存する前のファイルを想定して、名前を空にする (userId 表示の確認用)
 */
export function buildDemoStreamActivities(
  now: Date,
  users: readonly UserStatsRecord[],
  rand: () => number = Math.random
): DemoStreamActivity[] {
  return DEMO_STREAMS.map(({ daysAgo, hour, userCount }, frameIndex) => {
    const start = new Date(now)
    start.setDate(start.getDate() - daysAgo)
    start.setHours(hour, 0, 0, 0)

    const map: StreamActivityMap = new Map()
    users.slice(0, userCount).forEach((user, index) => {
      const no = 1 + Math.floor(rand() * 40)
      const activity: StreamActivity = {
        userName: user.userName,
        profileImage: '',
        tc: Math.max(user.tc, no),
        no,
        giftPrice: rand() < 0.3 ? Math.floor(rand() * 10) * 500 : 0,
      }
      if (frameIndex === DEMO_STREAMS.length - 1 && index === 0) activity.userName = ''
      map.set(user.userId, activity)
    })
    return { streamId: createStreamId(start), users: map }
  })
}

/**
 * 保存済みの枠が1つもないときだけ、ダミーの枠を保存する (起動のたびに増えないように)
 */
export async function seedDemoStreamActivities(users: readonly UserStatsRecord[]): Promise<void> {
  const existing = await fileSystem.getFileList(DIR_NAME.streamActivity, {
    withMeta: false,
    recursive: false,
    readOnly: true,
  })
  if (existing.length > 0) return
  // 一覧は更新日時の新しい順なので、古い枠から順に保存する (日付の順と、一覧の順を合わせる)
  const frames = buildDemoStreamActivities(new Date(), users).sort((a, b) => a.streamId.localeCompare(b.streamId))
  for (const frame of frames) {
    await streamActivityFileStore.save(frame)
    await new Promise((resolve) => setTimeout(resolve, 10)) // 更新日時 (ミリ秒) が同じにならないように
  }
}
