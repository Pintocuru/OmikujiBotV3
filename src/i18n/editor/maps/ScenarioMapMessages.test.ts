// src/i18n/editor/maps/ScenarioMapMessages.test.ts
import { describe, expect, it } from 'vitest'
import { scenarioMapMessages } from './ScenarioMapMessages'

describe('scenarioMapMessages UserTagRegister', () => {
  it.each(['ja', 'en'] as const)('%s に gameMeta と gameParams の文言がある', (locale) => {
    const { gameMeta, gameParams } = scenarioMapMessages[locale].mapText
    expect(gameMeta.UserTagRegister.label).not.toBe('')
    expect(gameMeta.UserTagRegister.description).not.toBe('')
    for (const input of ['key', 'mode', 'value', 'pattern'] as const) {
      expect(gameParams.UserTagRegister[input].label).not.toBe('')
      expect(gameParams.UserTagRegister[input].description).not.toBe('')
    }
    expect(gameParams.UserTagRegister.mode.options.fixed).not.toBe('')
    expect(gameParams.UserTagRegister.mode.options.regex).not.toBe('')
  })
})
