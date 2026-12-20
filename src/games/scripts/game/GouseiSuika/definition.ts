// src/games/scripts/game/GouseiSuika/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { gouseiSuikaMeta } from './meta'

export const gouseiSuikaGame = defineGameScript({
  key: 'GouseiSuika',
  loader: () => import('./execute'),
  meta: gouseiSuikaMeta,
  icon: 'Apple',
})
