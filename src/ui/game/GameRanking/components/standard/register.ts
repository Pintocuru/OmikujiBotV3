// src/ui/game/GameRanking/components/standard/register.ts
import type { RankingComponentOf } from '@/types/ui'
import { registerGameRankingComponents, type GameRankingComponent } from '@/ui/game/GameRanking/GameRankingRegistry'

/**
 * GameRanking 標準セット
 */
const standardComponents = {
  standard: { labelKey: 'uiComponents.gameRanking.standard.label', loader: () => import('./Standard.vue') },
  suikaGame: { labelKey: 'uiComponents.gameRanking.suikaGame.label', loader: () => import('./SuikaGame.vue') },
} satisfies Record<RankingComponentOf<'standard'>, GameRankingComponent>

export const registerStandardRankingComponents = (select: ReadonlySet<string>) =>
  registerGameRankingComponents({ standard: standardComponents }, select)
