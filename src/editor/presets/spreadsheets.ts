// src/editor/presets/spreadsheets.ts
import { SpreadsheetsTriggerSchema } from '@/types/OmikujiData/'
import { buildSimpleScenario, message } from './helpers'
import type { PresetDefinition } from './types'

const formArrived: PresetDefinition<'spreadsheets'> = {
  id: 'formArrived',
  category: 'spreadsheets',
  build: () => {
    const { key, scenarios } = buildSimpleScenario('フォーム受付', [message('フォームが届きました: <<sheet1>>')])
    return {
      assets: { scenarios },
      events: [
        { name: 'フォーム受付', destination: { kind: 'scenario', key }, trigger: SpreadsheetsTriggerSchema.parse({}) },
      ],
    }
  },
}

export const spreadsheetsPresets = [formArrived]
