// server/core/services/streamActivityFileStore.ts
// 枠ごとの活動 (data/stream-activity/<streamId>.json) のファイル保存。StreamActivityTracker の保存先 (StreamActivityStore) の実装
import { z } from 'zod'
import { StreamIdSchema } from '@/types/api'
import { DIR_NAME } from '@server/core/constants'
import * as fileSystem from '@server/core/services/fileSystemService'
import { isSafeRecordKey } from '@server/core/utils/validation'
import type { StreamActivityMap, StreamActivityStore } from '@server/core/services/streamActivityTracker'

// ファイルへの保存 (userStatsHandler と同じ data 配下 + lock。lock は Tracker の persist が取る)

/** 保存ファイル (server/data/stream-activity/<streamId>.json) の形。ファイル名が枠 ID */
// userName / profileImage は後から足した項目。無い過去のファイルも読めるよう、任意 (既定は空) にしている
export const StreamActivityFileSchema = z.object({
  streamId: StreamIdSchema,
  users: z.record(
    z.string(),
    z.object({
      userName: z.string().default(''),
      profileImage: z.string().default(''),
      tc: z.number(),
      no: z.number(),
      giftPrice: z.number(),
    })
  ),
})

export const toFileName = (streamId: string) => `${streamId}.json`

/** 読めないファイルは、次の保存で上書きされて消えないよう、別名に退避する (退避先は枠 ID として読まれない名前) */
async function backupUnreadableFile(streamId: string, cause: unknown): Promise<void> {
  const backupName = toFileName(streamId).replace(/\.json$/, `.corrupt-${Date.now()}.json`)
  console.error(`[StreamActivity] ${toFileName(streamId)} を読めません。${backupName} に退避します:`, cause)
  try {
    await fileSystem.moveFile(DIR_NAME.streamActivity, toFileName(streamId), backupName)
  } catch (error) {
    console.error('[StreamActivity] 読めないファイルを退避できませんでした:', error)
  }
}

/** ファイルへの保存 (テスト用に export) */
export const streamActivityFileStore: StreamActivityStore = {
  async loadLatest() {
    const files = await fileSystem.getFileList(DIR_NAME.streamActivity, {
      withMeta: false,
      recursive: false,
      readOnly: true,
    })
    // 枠 ID は日時なので、文字列で並べた最後が直近
    const latestId = files
      .map((file) => file.name)
      .filter((name) => !name.includes('/') && name.endsWith('.json'))
      .map((name) => name.replace(/\.json$/, ''))
      .filter((id) => StreamIdSchema.safeParse(id).success)
      .sort()
      .at(-1)
    if (!latestId) return null

    try {
      const file = StreamActivityFileSchema.parse(
        await fileSystem.loadFile(DIR_NAME.streamActivity, toFileName(latestId))
      )
      const users: StreamActivityMap = new Map()
      for (const [userId, activity] of Object.entries(file.users)) {
        if (isSafeRecordKey(userId)) users.set(userId, activity)
      }
      return { streamId: latestId, users }
    } catch (error: any) {
      if (error?.code !== 'ENOENT') await backupUnreadableFile(latestId, error)
      return null
    }
  },

  async save({ streamId, users }) {
    const file = { streamId, users: Object.fromEntries(users) }
    await fileSystem.saveFile(DIR_NAME.streamActivity, toFileName(streamId), JSON.stringify(file))
  },
}
