// src/games/types/GameScriptTypes.ts
import { BotMessageRankingType } from '@/types/generator'
import { BaseRecordType } from '@/types/core'
import { OmikenCommentType } from '@/types/OmikenComment'
import { ScenarioStepType } from '@/types/OmikujiData'
import { GameStateType } from '@/types/api'
import type { GameLocaleType } from '@/types/OmikujiData'

// スクリプトプリセット
export interface ScriptPreset extends BaseRecordType {
  execute: ScriptClass // メイン実行クラス
}

// ran実行時の返り値
export interface ScriptResult {
  steps: ScenarioStepType[]
  rankingMessages: BotMessageRankingType[]
}

// 実行時の読み取り専用コンテキスト (省略時は DEFAULT_GAME_LOCALE として扱う)
export interface GameRunContext {
  locale: GameLocaleType // 配信中に話す言語(設定の generator.locale)
}

// スクリプトのメイン実行クラス
export interface ScriptClass {
  run(
    queryString: string,
    characterKey: string,
    omiken?: OmikenCommentType,
    ctx?: GameRunContext
  ): ScriptResult | Promise<ScriptResult> // メイン実行関数
  sampleRun?(queryString?: string, ctx?: GameRunContext): string // エディター用サンプルゲーム関数
  getGameState?(): GameStateType // ゲームステート取得(任意)
}
