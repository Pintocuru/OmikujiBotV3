// server/core/services/scoreRecordService.ts
// 配信単位に紐づかない、得点・チームの記録帳。
// nextNumber は記録削除後も減らさず、通し番号の再利用を防ぐ。
import { z } from 'zod'
import * as fileSystem from '@server/core/services/fileSystemService'
import { FILE_NAME } from '@server/core/constants'
import { withLock } from '@server/core/utils/mutex'
import { ScoreRecordSchema, type ScoreRecordType } from '@/types/api'

const LOCK_KEY = 'score-records'
const StoreSchema = z
  .object({
    nextNumber: z.number().int().positive(),
    records: z.array(ScoreRecordSchema),
  })
  .refine(({ nextNumber, records }) => nextNumber > records.reduce((max, record) => Math.max(max, record.number), 0))
export type ScoreRecordStoreType = z.infer<typeof StoreSchema>

const emptyStore = (): ScoreRecordStoreType => ({ nextNumber: 1, records: [] })

async function readStore(): Promise<ScoreRecordStoreType> {
  try {
    return StoreSchema.parse(await fileSystem.loadFile('data', FILE_NAME.scoreRecords))
  } catch (error: any) {
    if (error?.code === 'ENOENT') return emptyStore()
    // 記録帳が壊れている場合、空で上書きして過去の記録を失わないよう停止する。
    throw error
  }
}

/** 記録を追加。保存前の状態を返し、後続の UserStats 保存に失敗した場合に戻せるようにする。 */
export async function appendScoreRecord(
  input: Omit<ScoreRecordType, 'number'>
): Promise<{ record: ScoreRecordType; previous: ScoreRecordStoreType }> {
  return withLock(LOCK_KEY, async () => {
    const previous = await readStore()
    const record = ScoreRecordSchema.parse({ ...input, number: previous.nextNumber })
    const next: ScoreRecordStoreType = {
      nextNumber: previous.nextNumber + 1,
      records: [...previous.records, record],
    }
    await fileSystem.saveFile('data', FILE_NAME.scoreRecords, JSON.stringify(next))
    return { record, previous }
  })
}

/** 保存済みの記録を取得する */
export async function listScoreRecords(): Promise<ScoreRecordType[]> {
  return withLock(LOCK_KEY, async () => (await readStore()).records)
}
/**
 * 記録保存後に UserStats の保存が失敗した場合のロールバック
 * 保存前の状態 (previous) へ丸ごと戻すと、追記と取り消しの間に行われた記録の編集・削除まで消してしまう。
 * そのため、追記した1件 (番号は previous.nextNumber) だけを取り除く。
 * nextNumber を戻すのは、追記のあとに別の記録が追加されていないときだけ (追記は saveScoreRecord だけが行い、UserStats の lock 内で直列になる)
 */
export async function rollbackScoreRecords(previous: unknown): Promise<void> {
  const validated = StoreSchema.parse(previous)
  const appendedNumber = validated.nextNumber
  await withLock(LOCK_KEY, async () => {
    const store = await readStore()
    const records = store.records.filter((record) => record.number !== appendedNumber)
    const nextNumber = store.nextNumber === appendedNumber + 1 ? appendedNumber : store.nextNumber
    await fileSystem.saveFile('data', FILE_NAME.scoreRecords, JSON.stringify({ nextNumber, records }))
  })
}

/** 記録のタイトル・概要・日時・得点を直す。指定しなかった項目はそのまま。その番号の記録がなければ null */
export async function updateScoreRecord(
  number: number,
  patch: Partial<Pick<ScoreRecordType, 'title' | 'description' | 'recordedAt' | 'users' | 'teamScores'>>
): Promise<ScoreRecordType | null> {
  return withLock(LOCK_KEY, async () => {
    const store = await readStore()
    const index = store.records.findIndex((record) => record.number === number)
    if (index < 0) return null
    const record = ScoreRecordSchema.parse({
      ...store.records[index],
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.description !== undefined ? { description: patch.description } : {}),
      ...(patch.recordedAt !== undefined ? { recordedAt: patch.recordedAt } : {}),
      ...(patch.users !== undefined ? { users: patch.users } : {}),
      ...(patch.teamScores !== undefined ? { teamScores: patch.teamScores } : {}),
    })
    const records = store.records.map((current, i) => (i === index ? record : current))
    await fileSystem.saveFile('data', FILE_NAME.scoreRecords, JSON.stringify({ ...store, records }))
    return record
  })
}

/** 記録を削除する。nextNumber は減らさない (通し番号を再利用しない)。その番号の記録がなければ false */
export async function deleteScoreRecord(number: number): Promise<boolean> {
  return withLock(LOCK_KEY, async () => {
    const store = await readStore()
    if (!store.records.some((record) => record.number === number)) return false
    const records = store.records.filter((record) => record.number !== number)
    await fileSystem.saveFile('data', FILE_NAME.scoreRecords, JSON.stringify({ ...store, records }))
    return true
  })
}
