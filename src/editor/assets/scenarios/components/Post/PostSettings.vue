<!-- src/editor/assets/scenarios/components/Post/PostSettings.vue -->
<template>
  <!-- キャラクター選択 -->
  <SettingItem layout="vertical" icon="User" labelKey="scenarioStep.common.character">
    <CharacterIconPicker :character-key="step.characterKey ?? ''" :icon-key="step.iconKey" @select="updateStep" />
  </SettingItem>

  <!-- 投稿文 -->
  <SettingItem
    icon="Megaphone"
    layout="vertical"
    labelKey="scenarioStep.postSettings.message"
    infoKey="scenarioStep.postSettings.messageInfo"
    :infoUrl="CONTENT_PLACEHOLDER_HELP_URL"
  >
    <MessageTextDialog v-model="message" />
  </SettingItem>

  <p class="text-sm opacity-60">{{ t('scenarioStep.postSettings.note') }}</p>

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

  const { t } = useI18n()

  const props = defineProps<{
    step: ScenarioStepPostType
  }>()

  const emit = defineEmits<{
    'update:step': [step: ScenarioStepPostType]
  }>()

  const { data } = storeToRefs(useOmikujiStore())
  const soundEnabled = computed(() => data.value.settings.generator.soundEnabled)

  const updateStep = (updates: Partial<ScenarioStepPostType>) => {
    emit('update:step', { ...props.step, ...updates })
  }

  const message = computed<string>({
    get: () => props.step.message ?? '',
    set: (value) => updateStep({ message: value }),
  })
</script>
