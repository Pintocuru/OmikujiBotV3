<!-- src/editor/assets/scenarios/components/Sounds/SoundSettings.vue -->
<template>
  <SettingItem icon="Volume2" labelKey="scenarioStep.sound.label" descriptionKey="scenarioStep.sound.desc">
    <!-- プリセット選択 -->
    <select v-model="sound" class="select select-sm w-full">
      <option value="">{{ t('scenarioStep.common.none') }}</option>
      <option v-for="(_, key) in soundMap" :key="key" :value="key">{{ t(`mapText.sound.${key}`) }} ({{ key }})</option>
    </select>
  </SettingItem>

  <!-- カスタムサウンド -->
  <SettingItem icon="Volume2" labelKey="scenarioStep.sound.customLabel" descriptionKey="scenarioStep.sound.customDesc">
    <input
      v-model="soundPath"
      type="text"
      class="input input-sm w-full"
      :placeholder="t('scenarioStep.sound.customPlaceholder')"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { ScenarioStepMessageType, ScenarioStepPostType, ScenarioStepSoundType } from '@/types/OmikujiData'
  import { soundMap } from '@/maps/OmikujiData'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  const { t } = useI18n()

  const props = defineProps<{
    step: ScenarioStepMessageType | ScenarioStepPostType | ScenarioStepSoundType
  }>()

  const emit = defineEmits<{
    'update:step': [step: ScenarioStepMessageType | ScenarioStepPostType | ScenarioStepSoundType]
  }>()

  const updateStep = (updates: Partial<ScenarioStepMessageType | ScenarioStepPostType | ScenarioStepSoundType>) => {
    const updatedStep = { ...props.step, ...updates } as
      ScenarioStepMessageType | ScenarioStepPostType | ScenarioStepSoundType
    emit('update:step', updatedStep)
  }

  // プリセット選択時は soundPath をクリア
  const sound = computed({
    get: () => props.step.sound || '',
    set: (value) => updateStep({ sound: value || '', soundPath: '' }),
  })

  // カスタムパス入力時は sound をクリア
  const soundPath = computed({
    get: () => props.step.soundPath || '',
    set: (value) => updateStep({ soundPath: value || '', sound: value ? '' : props.step.sound }),
  })
</script>
