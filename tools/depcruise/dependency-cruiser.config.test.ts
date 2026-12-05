// tools/depcruise/dependency-cruiser.config.test.ts
import { describe, expect, it } from 'vitest'
import config from './dependency-cruiser.config'

const USER_STATS_API_PATH = 'src/manager/services/userStatsApi.ts'

function matchesPattern(pattern: string | string[] | undefined, target: string): boolean {
  if (!pattern) return false
  const patterns = Array.isArray(pattern) ? pattern : [pattern]
  return patterns.some((p) => new RegExp(p).test(target))
}

function isUserStatsApiForbidden(fromPath: string): boolean {
  const rule = config.forbidden?.find((r) => r.name === 'ui-no-user-stats-api')
  if (!rule || !('to' in rule)) throw new Error('ui-no-user-stats-api rule not found')

  if (!matchesPattern(rule.to.path, USER_STATS_API_PATH)) return false
  if (!matchesPattern(rule.from.path, fromPath)) return false
  if (matchesPattern(rule.from.pathNot, fromPath)) return false

  return true
}

describe('dependency-cruiser ui-no-user-stats-api rule', () => {
  it('表示専任モジュール (src/ui, src/layout) からの import を禁止する', () => {
    expect(isUserStatsApiForbidden('src/ui/components/UserCard.vue')).toBe(true)
    expect(isUserStatsApiForbidden('src/ui/composables/useSample.ts')).toBe(true)
    expect(isUserStatsApiForbidden('src/layout/MainLayout.vue')).toBe(true)
  })

  it('src/engine および gameScript の execute.ts 以外からの import を禁止する', () => {
    expect(isUserStatsApiForbidden('src/engine/core/Runner.ts')).toBe(true)
    expect(isUserStatsApiForbidden('src/games/scripts/game/GouseiSuika/game.ts')).toBe(true)
    expect(isUserStatsApiForbidden('src/games/scripts/tool/CommentBot/params.ts')).toBe(true)
    expect(isUserStatsApiForbidden('src/games/shared/helper.ts')).toBe(true)
  })

  it('gameScript の実行入口 (src/games/scripts/*/execute.ts) からの import を許可する', () => {
    expect(isUserStatsApiForbidden('src/games/scripts/tool/UserTagRegister/execute.ts')).toBe(false)
    expect(isUserStatsApiForbidden('src/games/scripts/game/GouseiSuika/execute.ts')).toBe(false)
  })
})
