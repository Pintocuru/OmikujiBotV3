// src/console/control/UsersConsole/composables/useRecordTitleSuggestion.ts
import { scoreRecordApi } from '@/manager/services/scoreRecordApi'
import { recentTitles, suggestNextTitle } from '../scripts/recordTitle'

export interface RecordTitleSuggestion {
  /** タイトル欄に最初から入れる値 (直近のタイトルの番号を +1 したもの) */
  title: string
  /** 最近のタイトル (新しい順) */
  recent: string[]
}

/**
 * 「記録してリセット」を開くときのタイトルの候補を、保存済みの記録から作る
 * 取得に失敗しても記録そのものはできるべきなので、失敗したときは空の候補を返す
 */
export async function loadRecordTitleSuggestion(): Promise<RecordTitleSuggestion> {
  try {
    const records = await scoreRecordApi.list()
    const recent = recentTitles(
      [...records].sort((a, b) => b.number - a.number).map((record) => record.title),
      5
    )
    return { title: suggestNextTitle(recent[0] ?? ''), recent }
  } catch {
    return { title: '', recent: [] }
  }
}
