// src/editor/assets/scenarios/components/items/ScenarioStepKindMap.ts
import type { Component } from 'vue'
import {
  ScenarioStepCallSchema,
  ScenarioStepGameScriptSchema,
  ScenarioStepMessageSchema,
  ScenarioStepPostSchema,
  ScenarioStepSoundSchema,
  ScenarioStepVariableSchema,
  ScenarioStepWordPartySchema,
  type ScenarioStepKind,
  type ScenarioStepType,
} from '@/types/OmikujiData'
import MessageSettings from '../Message/MessageSettings.vue'
import PostSettings from '../Post/PostSettings.vue'
import SoundSettings from '../Sounds/SoundSettings.vue'
import WordPartySettings from '../WordParty/WordPartySettings.vue'
import VariableSettings from '../variable/VariableSettings.vue'
import ScenarioCallSettings from '../Call/ScenarioCallSettings.vue'
import GameScriptSettings from '../gameScript/GameScriptSettings.vue'

// kind → 設定コンポーネント
export const settingsComponentMap: Record<ScenarioStepKind, Component> = {
  message: MessageSettings,
  sound: SoundSettings,
  post: PostSettings,
  wordParty: WordPartySettings,
  variable: VariableSettings,
  gameScript: GameScriptSettings,
  scenarioCall: ScenarioCallSettings,
}

// kind → スキーマ (parse の結果だけ使うので、構造的な型にしてバージョン差を避ける)
export const stepSchemaMap: Record<ScenarioStepKind, { parse: (value: unknown) => ScenarioStepType }> = {
  message: ScenarioStepMessageSchema,
  sound: ScenarioStepSoundSchema,
  post: ScenarioStepPostSchema,
  wordParty: ScenarioStepWordPartySchema,
  variable: ScenarioStepVariableSchema,
  gameScript: ScenarioStepGameScriptSchema,
  scenarioCall: ScenarioStepCallSchema,
}
