// src/i18n/editor/ja/OmikujiDataMaps.ts
import {
  characterMapMessages,
  commonMapMessages,
  engineMapMessages,
  eventMapMessages,
  scenarioMapMessages,
  uiMapMessages,
} from './maps'

export const omikujiDataMapMessages = {
  mapText: {
    ...characterMapMessages.mapText,
    ...scenarioMapMessages.mapText,
    ...eventMapMessages.mapText,
    ...uiMapMessages.mapText,
    ...commonMapMessages.mapText,
    ...engineMapMessages.mapText,
  },
} as const
