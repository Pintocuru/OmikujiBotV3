// src/games/scripts/game/GouseiSuika/execute.ts
import { OmikenCommentType } from '@/types/OmikenComment'
import { GameRunContext, ScriptClass, ScriptResult } from '@/games/types'
import { DEFAULT_GAME_LOCALE } from '@/types/OmikujiData'

import { GameParams, GameParamsSchema } from './params'
import { prepareUserInfo } from '@/games/shared/userInfo'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { buildVariableStep } from '@/games/shared/variableStep'
import { OUTPUT_MESSAGE, OUTPUT_POINTS, OUTPUT_SYMBOL } from './meta'
import { GachaGame } from './game'
import { msg } from './messages'

export class ExecuteScript implements ScriptClass {
  run(queryString: string, _characterKey: string, omiken?: OmikenCommentType, ctx?: GameRunContext): ScriptResult {
    const locale = ctx?.locale ?? DEFAULT_GAME_LOCALE
    const params = this.parseParams(queryString)
    const gameResult = new GachaGame(params).play()

    const user = prepareUserInfo(omiken, msg(locale, 'botName'))
    const bubbleText = msg(locale, 'score', { user: user.userName, points: gameResult.points })

    const symbol = msg(locale, `mode.${params.mode}`)

    return {
      steps: [
        buildVariableStep(
          [
            { variable: OUTPUT_POINTS, value: gameResult.points },
            { variable: OUTPUT_SYMBOL, value: symbol },
            { variable: OUTPUT_MESSAGE, value: bubbleText },
          ],
          omiken?.userId
        ),
        ...gameResult.postArray,
      ],
    }
  }

  sampleRun(queryString: string, ctx?: GameRunContext): string {
    const locale = ctx?.locale ?? DEFAULT_GAME_LOCALE
    const params = this.parseParams(queryString)
    const gameResult = new GachaGame(params).play()
    return msg(locale, 'score', { user: msg(locale, 'sampleUser'), points: gameResult.points })
  }

  private parseParams(queryString: string): GameParams {
    const paramsObject = parseQueryString(queryString)
    return GameParamsSchema.parse(paramsObject)
  }
}

export default new ExecuteScript()
