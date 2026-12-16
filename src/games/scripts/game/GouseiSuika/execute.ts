// src/games/scripts/game/GouseiSuika/execute.ts
import { ScenarioStepMessageSchema, ScenarioStepType } from '@/types/OmikujiData'
import { OmikenCommentType } from '@/types/OmikenComment'
import { GameRunContext, ScriptClass, ScriptResult } from '@/games/types'
import { DEFAULT_GAME_LOCALE } from '@/types/OmikujiData'

import { GameParams, GameParamsSchema } from './params'
import { buildBotMessageRanking, prepareUserInfo } from '@/games/shared/rankingMessage'
import { parseQueryString } from '@/games/shared/parseQueryString'
import { buildVariableStep } from '@/games/shared/variableStep'
import { OUTPUT_POINTS, OUTPUT_SYMBOL } from './meta'
import { GachaGame } from './game'
import { msg } from './messages'

export class ExecuteScript implements ScriptClass {
  run(queryString: string, characterKey: string, omiken?: OmikenCommentType, ctx?: GameRunContext): ScriptResult {
    const locale = ctx?.locale ?? DEFAULT_GAME_LOCALE
    const params = this.parseParams(queryString)
    const gameResult = new GachaGame(params).play()

    const user = prepareUserInfo(omiken, msg(locale, 'botName'))
    const bubbleText = msg(locale, 'score', { user: user.userName, points: gameResult.points })

    // omiken(コメント)がある場合のみランキング用メッセージを付与
    const symbol = msg(locale, `mode.${params.mode}`)
    const rankingMessages = omiken
      ? [
          buildBotMessageRanking({
            user,
            score: gameResult.points,
            symbol,
            gameKey: 'GouseiSuika',
          }),
        ]
      : []

    return {
      steps: [
        buildVariableStep(
          [
            { variable: OUTPUT_POINTS, value: gameResult.points },
            { variable: OUTPUT_SYMBOL, value: symbol },
          ],
          omiken?.userId
        ),
        ...this.buildSteps(gameResult.postArray, characterKey, bubbleText),
      ],
      rankingMessages,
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

  /**
   * ステップ の構築
   */
  private buildSteps(postArray: ScenarioStepType[], characterKey: string, bubbleText: string): ScenarioStepType[] {
    const messageAction = ScenarioStepMessageSchema.parse({
      delaySeconds: 3.5,
      characterKey,
      message: bubbleText,
      sound: 'decision',
    })

    return [...postArray, messageAction]
  }
}

export default new ExecuteScript()
