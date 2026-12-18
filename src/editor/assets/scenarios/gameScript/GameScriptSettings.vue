<!-- src/editor/assets/scenarios/gameScript/GameScriptSettings.vue -->
<template>
  <!-- 実行するゲームスクリプト -->
  <SettingItem layout="vertical" icon="Gamepad2" labelKey="scenarioStep.gameScript.gameLabel">
    <IconRadioGroup
      v-model="scriptKey"
      i18n-prefix="mapText.gameMeta"
      :icons="gameIcons"
      :keys="gameKeys"
      allow-empty
      :empty-label="t('scenarioStep.common.unselected')"
      :aria-label="t('scenarioStep.gameScript.gameLabel')"
    />
  </SettingItem>

  <!-- キャラクター -->
  <SettingItem layout="vertical" icon="User" labelKey="scenarioStep.common.character">
    <CharacterIconPicker
      :character-key="characterKey"
      :is-icon-key="false"
      @select="characterKey = $event.characterKey"
    />
  </SettingItem>

  <!-- パラメータ: 宣言のあるゲームは項目ごとの入力欄、ないゲームは従来の手入力欄 -->
  <GameScriptParamFields
    v-if="meta && scriptKey"
    v-model:query-string="queryString"
    :game-key="scriptKey"
    :meta="meta"
  />
  <SettingItem
    v-else
    icon="Code2"
    labelKey="scenarioStep.gameScript.paramLabel"
    descriptionKey="scenarioStep.gameScript.paramDesc"
  >
    <input
      v-model="queryString"
      type="text"
      class="input input-bordered input-sm w-full"
      :placeholder="t('scenarioStep.gameScript.paramPlaceholder')"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { isGameScriptKey, type GameScriptKey, type ScenarioStepGameScriptType } from '@/types/OmikujiData'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { getRegisteredGameScriptKeys } from '@/games/gameScriptRegistry'
  import CharacterIconPicker from '@/editor/parts/CharacterPicker/CharacterIconPicker.vue'
  import { gameIcons } from '@/maps/games'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'
  import GameScriptParamFields from './GameScriptParamFields.vue'
  import { getGameScriptMeta } from '@/games/gameScriptMeta'

  const { t } = useI18n()

  const props = defineProps<{
    step: ScenarioStepGameScriptType
  }>()

  const emit = defineEmits<{
    'update:step': [step: ScenarioStepGameScriptType]
  }>()

  const updateStep = (updates: Partial<ScenarioStepGameScriptType>) => {
    emit('update:step', { ...props.step, ...updates })
  }

  const registeredKeys = getRegisteredGameScriptKeys()

  const scriptKey = computed<GameScriptKey | ''>({
    get: () => (isGameScriptKey(props.step.scriptKey) ? props.step.scriptKey : ''),
    set: (value) => {
      if (value === scriptKey.value) return
      // パラメータはゲームごとに違うので、切り替えるときに前のゲームの値は持ち越さない
      updateStep({ scriptKey: value, queryString: '' })
    },
  })

  // 現在のゲームがこのビルドで未登録でも、選択状態を見せるため選択肢に残す
  const gameKeys = computed<GameScriptKey[]>(() =>
    scriptKey.value && !registeredKeys.includes(scriptKey.value) ? [...registeredKeys, scriptKey.value] : registeredKeys
  )

  // 選択中のゲームの入出力宣言 (宣言のないゲームは undefined)
  const meta = computed(() => (scriptKey.value ? getGameScriptMeta(scriptKey.value) : undefined))

  function createStepComputed<K extends keyof ScenarioStepGameScriptType>(key: K) {
    return computed({
      get: () => props.step[key],
      set: (value: ScenarioStepGameScriptType[K]) =>
        updateStep({ [key]: value } as Partial<ScenarioStepGameScriptType>),
    })
  }
  const characterKey = createStepComputed('characterKey')
  const queryString = createStepComputed('queryString')
</script>
