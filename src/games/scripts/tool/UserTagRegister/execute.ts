// src/games/scripts/tool/UserTagRegister/execute.ts
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { ScriptClass, ScriptResult } from '@/games/types'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { userStatsApi } from '@/manager/services/userStatsApi'
import { isHttpUnavailable } from '@/sdk/http/httpAvailability'
import { GameParamsSchema } from './params'

const EMPTY_RESULT: ScriptResult = { steps: [], rankingMessages: [] }

export class ExecuteScript implements ScriptClass {
  async run(queryString: string, _characterKey: string, omiken?: OmikenCommentType): Promise<ScriptResult> {
    if (isHttpUnavailable() || !omiken?.userId) return EMPTY_RESULT

    const parsed = GameParamsSchema.safeParse(parseQueryString(queryString))
    if (!parsed.success) return EMPTY_RESULT

    const { key, mode, value, pattern } = parsed.data
    let tagValue = value

    if (mode === 'regex') {
      try {
        const match = new RegExp(pattern).exec(omiken.comment)
        tagValue = match?.[1] ?? ''
      } catch {
        return EMPTY_RESULT
      }
      // 抽出モードでは空文字を登録しない
      if (tagValue === '') return EMPTY_RESULT
    }

    try {
      await userStatsApi.updateUserStats([
        { userId: omiken.userId, setTag: { key, value: tagValue } },
      ])
    } catch {
      // サーバー不在・通信失敗で Generator の処理を止めない
    }

    return EMPTY_RESULT
  }

  sampleRun(queryString = ''): string {
    const parsed = GameParamsSchema.safeParse(parseQueryString(queryString))
    if (!parsed.success) return '設定値が不正です'

    const { key, mode, value, pattern } = parsed.data
    return mode === 'fixed'
      ? `tags[${key}] = ${JSON.stringify(value)} (固定値)`
      : `tags[${key}] = 正規表現 / ${pattern} / のキャプチャグループ1`
  }
}

export default new ExecuteScript()
