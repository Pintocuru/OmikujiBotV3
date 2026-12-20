// src/common/UserStats/collectUserTagKeys.ts
// おみくじデータの UserTagRegister ステップから、登録しようとしている tag の key を集める(editor の入力候補用)。
// サーバーやユーザーデータには依存せず、編集中のデータだけで分かる。データ全体を走査するだけなので、必要なときに computed で呼ぶ。
import { parseQueryString } from '@/games/shared/parseQueryString'
import type { GameScriptKey } from '@/types/OmikujiData'

// GameScript のキーが変わったときに、型エラーで気づけるようにする
const USER_TAG_REGISTER_KEY = 'UserTagRegister' satisfies GameScriptKey

/** collectUserTagKeys が読む、シナリオ(assets.scenarios の値)の最小の形 */
type ScenarioLike = {
  steps: Record<string, { kind: string; scriptKey?: string; queryString?: string }>
}

/** UserTagRegister が登録する tag の key を、重複なし・五十音順で返す */
export function collectUserTagKeys(scenarios: Record<string, ScenarioLike>): string[] {
  const keys = new Set<string>()
  for (const scenario of Object.values(scenarios)) {
    for (const step of Object.values(scenario.steps)) {
      if (step.kind !== 'gameScript' || step.scriptKey !== USER_TAG_REGISTER_KEY) continue
      const key = parseQueryString(step.queryString ?? '').key?.trim()
      if (key) keys.add(key)
    }
  }
  return [...keys].sort((a, b) => a.localeCompare(b, 'ja'))
}
