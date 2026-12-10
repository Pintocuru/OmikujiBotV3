// src/i18n/editor/ja/maps/OmikujiDataMaps.ts
import { characterMapMessages } from './CharacterMapMessages'
import { engineMapMessages } from './EngineMapMessages'
import { eventMapMessages } from './EventMapMessages'
import { scenarioMapMessages } from './ScenarioMapMessages'
import { uiMapMessages } from './UiMapMessages'

export const omikujiDataMapMessages = {
  mapText: {
    ...characterMapMessages.mapText,
    ...scenarioMapMessages.mapText,
    ...eventMapMessages.mapText,
    ...uiMapMessages.mapText,
    ...engineMapMessages.mapText,
  },
} as const
