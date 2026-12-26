<!-- src/editor/assets/scenarios/components/Post/PostSettings.vue -->
<template>
  <!-- キャラクター選択 -->
  <SettingItem layout="vertical" icon="User" labelKey="scenarioStep.common.character">
    <CharacterIconPicker :character-key="step.characterKey ?? ''" :icon-key="step.iconKey" @select="updateStep" />
  </SettingItem>

  <!-- 投稿文 -->
  <!-- TODO:i18n対応にして -->
  <SettingItem
    icon="Megaphone"
    labelKey="scenarioStep.postSettings.message"
    infoKey="scenarioStep.postSettings.messageInfo"
    description="わんコメへ投稿・読み上げをする内容"
    :infoUrl="CONTENT_PLACEHOLDER_HELP_URL"
  >
    <MessageTextDialog v-model="message" singleLine />
  </SettingItem>

  <!-- 投稿が無効になる設定のときだけ警告する(投稿される場合は何も出さない) -->
  <div v-if="invalidReason" role="alert" class="alert alert-warning text-sm">
    {{ t(`scenarioStep.postSettings.${invalidReason}`) }}
  </div>

  <SoundSettings v-if="soundEnabled" :step="step" @update:step="emit('update:step', $event as ScenarioStepPostType)" />
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import CharacterIconPicker from '@/editor/parts/CharacterPicker/CharacterIconPicker.vue'
  import { ScenarioStepPostType } from '@/types/OmikujiData'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import MessageTextDialog from '@/editor/parts/MessageTextDialog/MessageTextDialog.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SoundSettings from '../Sounds/SoundSettings.vue'
  import { CONTENT_PLACEHOLDER_HELP_URL } from '@/editor/constants/docsUrl'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'

  const { t } = useI18n()

  const props = defineProps<{
    step: ScenarioStepPostType
  }>()

  const emit = defineEmits<{
    'update:step': [step: ScenarioStepPostType]
  }>()

  const { data } = storeToRefs(useOmikujiStore())
  const { getCharacter } = useCharacterLookup()

  // キャラクター未設定・表示設定「なし」では投稿されない(PostOmikujiService の判定と揃える)
  const invalidReason = computed<'invalidNoCharacter' | 'invalidModeNone' | null>(() => {
    const character = props.step.characterKey ? getCharacter(props.step.characterKey) : null
    if (!character) return 'invalidNoCharacter'
    if (character.displayOption.mode === 'none') return 'invalidModeNone'
    return null
  })
  const soundEnabled = computed(() => data.value.settings.generator.soundEnabled)

  const updateStep = (updates: Partial<ScenarioStepPostType>) => {
    emit('update:step', { ...props.step, ...updates })
  }

  const message = computed<string>({
    get: () => props.step.message ?? '',
    set: (value) => updateStep({ message: value }),
  })
</script>
