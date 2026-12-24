// src/editor/presets/spreadsheets.ts
import { SpreadsheetsTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleMikuji, message } from './helpers'
import type { PresetDefinition } from './types'

const formArrived: PresetDefinition<'spreadsheets'> = {
  id: 'formArrived',
  category: 'spreadsheets',
  build: () => {
    const { key, mikuji, scenarios } = buildSimpleMikuji('フォーム受付', [message('フォームが届きました: <<sheet1>>')])
    return {
      assets: { mikuji: [mikuji], scenarios },
      events: [{ name: 'フォーム受付', mikujiKey: key, trigger: SpreadsheetsTriggerSchema.parse({}) }],
    }
  },
}

export const spreadsheetsPresets = [formArrived]
