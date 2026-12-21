// src/engine/GameScriptPlay/GameScriptsHandler.ts
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScenarioStepGameScriptType } from '@/types/OmikujiData/'

import { GameScriptManager } from '@/engine/GameScriptPlay/GameScriptManager'
import { BotMessageType } from '@/types/generator'
import { BotMessageGenerator } from '@/engine/OmikujiResult/BotMessageGenerator'

export class GameScriptsHandler {
  constructor(
    private readonly playScript: GameScriptManager['playScript'],
    private readonly generator: BotMessageGenerator
  ) {}

  /**
   * gameScripts処理
   */
  async process(step: ScenarioStepGameScriptType, omiken?: OmikenCommentType): Promise<BotMessageType[]> {
    // 1. スクリプトの実行
    const scriptResult = await this.playScript(step, omiken)
    if (!scriptResult) return []

    const { steps } = scriptResult

    // 2. variable ステップの評価ブロックを評価し、message step の slots を変数として公開する
    for (const step of steps) {
      this.generator.evaluateVariableStep(step)
      this.generator.publishStepSlots(step, omiken?.userId ?? '')
    }

    // 3. わんコメへ投稿 & BotMessage を生成
    return this.generator.postAndGenerate(steps, omiken)
  }
}
