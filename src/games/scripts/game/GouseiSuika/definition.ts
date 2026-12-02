// src/games/scripts/game/GouseiSuika/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { docsLink } from '@/maps/games/GameScriptMap'
import { gouseiSuikaMeta } from './meta'

export const gouseiSuikaGame = defineGameScript({
  key: 'GouseiSuika',
  loader: () => import('./execute'),
  meta: gouseiSuikaMeta,
  icon: 'Apple',
  link: docsLink('2025-Q4/GouseiSuika/GouseiSuika.md', '2025-Q4/GouseiSuika/GouseiSuika.webp'),
})
