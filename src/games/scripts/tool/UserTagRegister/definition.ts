// src/games/scripts/tool/UserTagRegister/definition.ts
import { defineGameScript } from '@/register/define/defineGameScript'
import { userTagRegisterMeta } from './meta'

export const userTagRegisterGame = defineGameScript({
  key: 'UserTagRegister',
  loader: () => import('./execute'),
  meta: userTagRegisterMeta,
  icon: 'Tags',
})
