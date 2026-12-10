// src/ui/user/UserBoard/components/standard/register.ts
import type { BoardComponentOf } from '@/types/ui/user'
import { registerUserBoardComponents, type UserBoardComponent } from '../../UserBoardRegistry'

/**
 * UserBoard 標準セット (個人の得点: リスト・表彰台・横一列)
 */
const standardComponents = {
  ranking: {
    labelKey: 'uiComponents.userBoard.ranking.label',
    descriptionKey: 'uiComponents.userBoard.ranking.description',
    teamMode: 'none',
    hasTeamCharacters: false,
    loader: () => import('./Ranking.vue'),
  },
  rankingPlain: {
    labelKey: 'uiComponents.userBoard.rankingPlain.label',
    descriptionKey: 'uiComponents.userBoard.rankingPlain.description',
    teamMode: 'none',
    hasTeamCharacters: false,
    loader: () => import('./RankingPlain.vue'),
  },
  podium: {
    labelKey: 'uiComponents.userBoard.podium.label',
    descriptionKey: 'uiComponents.userBoard.podium.description',
    teamMode: 'none',
    hasTeamCharacters: false,
    loader: () => import('./Podium.vue'),
  },
  rankingStrip: {
    labelKey: 'uiComponents.userBoard.rankingStrip.label',
    descriptionKey: 'uiComponents.userBoard.rankingStrip.description',
    teamMode: 'none',
    hasTeamCharacters: false,
    loader: () => import('./RankingStrip.vue'),
  },
} satisfies Record<BoardComponentOf<'standard'>, UserBoardComponent>

export const registerStandardBoardComponents = (select: ReadonlySet<string>) =>
  registerUserBoardComponents({ standard: standardComponents }, select)
