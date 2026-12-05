// src/games/scripts/tool/UserTagRegister/meta.ts
import type { GameScriptMeta } from '@/games/types'
import { TAG_VALUE_MODES } from './params'

export const userTagRegisterMeta: GameScriptMeta = {
  inputs: [
    { key: 'key', type: 'text' },
    { key: 'mode', type: 'enum', options: TAG_VALUE_MODES, default: 'fixed' },
    { key: 'value', type: 'text' },
    { key: 'pattern', type: 'text' },
  ],
  outputs: [],
}
