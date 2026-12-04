// server/core/handlers/streamActivityHandler.ts
// 配信 (枠) ごとのユーザー活動履歴 (data/stream-activity/<streamId>.json) を閲覧するための、読み取りと削除だけの API。
// 集計値 (tc / no / giftPrice) を外部から書き換える経路は作らない (更新はコメントの記録 = streamActivityService だけ)。
import { ApiResult } from '@server/types'
import * as fileSystem from '@server/core/services/fileSystemService'
import {
  getCurrentStreamActivityId,
  StreamActivityFileSchema,
  STREAM_ACTIVITY_LOCK_KEY,
  toFileName,
} from '@server/core/services/streamActivityService'
import { ok, badRequest, fail, guard } from '@server/core/utils/result'
import { withLock } from '@server/core/utils/mutex'
import { isSafeRecordKey } from '@server/core/utils/validation'
import { DIR_NAME, HTTP } from '@server/core/constants'
import {
  StreamIdSchema,
  type StreamActivityDataType,
  type StreamActivityListItemType,
  type StreamActivityUserType,
} from '@/types/api'

/**
 * 一覧のユーザー数は、ファイルを開かないと分からない。一覧は自動更新のたびに呼ばれるので、
 * ファイルの更新日時が変わっていない枠は、前回数えた値を使う (枠が増えても、毎回全ファイルを読まない)
 * 値が null のファイルは、読めなかったもの (一覧に出さない。直るまで、同じ更新日時では読み直さない)
 */
const userCountCache = new Map<string, { modified: string; userCount: number | null }>()

/** テスト用: 数えた値の記憶を捨てる */
export const clearUserCountCache = (): void => userCountCache.clear()

/** 保存ファイルを読み、userId を安全なものだけに絞って配列にする。読めなければ例外 (ENOENT はそのまま) */
async function readActivity(streamId: string): Promise<StreamActivityDataType> {
  const file = StreamActivityFileSchema.parse(await fileSystem.loadFile(DIR_NAME.streamActivity, toFileName(streamId)))
  const users: StreamActivityUserType[] = Object.entries(file.users)
    .filter(([userId]) => isSafeRecordKey(userId))
    .map(([userId, activity]) => ({ userId, ...activity }))
  return { streamId, users }
}

/**
 * 保存済みの枠の一覧 (更新日時の新しい順)
 * 枠 ID として読めないファイル (読めなかったものの退避ファイルなど) と、読めない枠は含めない
 */
export async function listStreamActivities(): Promise<ApiResult> {
  return guard('List stream activities', 'Failed to list stream activities', async () => {
    const files = await fileSystem.getFileList(DIR_NAME.streamActivity, {
      withMeta: false,
      recursive: false,
      readOnly: true,
    })

    const targets = files
      .filter((f) => !f.name.includes('/') && f.name.endsWith('.json'))
      .map((f) => ({ streamId: f.name.replace(/\.json$/, ''), modified: f.modified }))
      .filter((f) => StreamIdSchema.safeParse(f.streamId).success)

    const items: StreamActivityListItemType[] = []
    for (const { streamId, modified } of targets) {
      let cached = userCountCache.get(streamId)
      if (cached?.modified !== modified) {
        let userCount: number | null = null
        try {
          userCount = (await readActivity(streamId)).users.length
        } catch (error: any) {
          // 一覧を数えている間に消えた枠は、黙って飛ばす。それ以外 (壊れたファイル) は、1回だけ記録する
          if (error?.code !== 'ENOENT') console.error(`[StreamActivity] ${toFileName(streamId)} を読めません:`, error)
        }
        cached = { modified, userCount }
        userCountCache.set(streamId, cached)
      }
      if (cached.userCount !== null) {
        items.push({ streamId, updatedAt: Date.parse(modified), userCount: cached.userCount })
      }
    }

    // 一覧から消えた枠 (削除など) の記憶は捨てる
    const present = new Set(targets.map((t) => t.streamId))
    for (const streamId of userCountCache.keys()) if (!present.has(streamId)) userCountCache.delete(streamId)

    items.sort((a, b) => b.updatedAt - a.updatedAt)
    return ok(items)
  })
}

/**
 * 1枠ぶんのユーザー活動を取得
 */
export async function loadStreamActivity(streamId: string | undefined): Promise<ApiResult> {
  const id = StreamIdSchema.safeParse(streamId)
  if (!id.success) return badRequest('Invalid streamId')

  return guard<unknown>(
    'Load stream activity',
    'Failed to load stream activity',
    async () => ok(await readActivity(id.data)),
    { notFound: 'Stream activity not found' }
  )
}

/**
 * 1枠ぶんのファイルを削除
 * 進行中の枠 (いま集計している枠) は削除できない (消しても、次の保存で書き戻されてしまうため)
 */
export async function deleteStreamActivity(streamId: string | undefined): Promise<ApiResult> {
  const id = StreamIdSchema.safeParse(streamId)
  if (!id.success) return badRequest('Invalid streamId')
  if (id.data === getCurrentStreamActivityId()) {
    return fail(HTTP.CONFLICT, 'The current stream activity cannot be deleted')
  }

  // 集計側の保存と同じ lock で直列にする
  return withLock(STREAM_ACTIVITY_LOCK_KEY, () =>
    guard(
      'Delete stream activity',
      'Failed to delete stream activity',
      async () => {
        await fileSystem.deleteFile(DIR_NAME.streamActivity, toFileName(id.data))
        userCountCache.delete(id.data)
        console.info(`🗑️ Deleted stream activity: ${id.data}`)
        return ok({ message: 'Stream activity deleted successfully' })
      },
      { notFound: 'Stream activity not found' }
    )
  )
}
