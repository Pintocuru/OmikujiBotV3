// src/games/scripts/tool/CommentBot/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { commentBotMeta } from './meta'

export const commentBotGame = defineGameScript({
  key: 'CommentBot',
  loader: () => import('./execute'),
  meta: commentBotMeta,
  icon: 'Bot',
})
