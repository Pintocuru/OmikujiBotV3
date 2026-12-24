<!-- src/editor/events/survey/SurveyTriggerEditor.vue -->
<template>
  <SettingItem icon="Clock" labelKey="surveyTrigger.timingLabel" descriptionKey="surveyTrigger.timingDescription">
    <div class="flex flex-wrap gap-2">
      <label v-for="key in surveyTimings" :key="key" class="cursor-pointer">
        <input type="radio" class="hidden" :checked="modelValue.timing === key" @change="select(key)" />
        <span
          class="badge badge-lg select-none"
          :class="modelValue.timing === key ? 'badge-primary' : 'badge-ghost'"
        >
          {{ t(`mapText.surveyTiming.${key}.label`) }}
        </span>
      </label>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { SurveyTimingType, SurveyTriggerType, surveyTimings } from '@/types/OmikujiData'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: SurveyTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const select = (value: SurveyTimingType) => {
    if (!props.selectedItemKey) return
    updateEventProperty('surveys', props.selectedItemKey, 'trigger', { ...props.modelValue, timing: value })
  }
</script>
