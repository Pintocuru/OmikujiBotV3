<!-- src/editor/events/survey/SurveyTriggerEditor.vue -->
<template>
  <SettingItem icon="Clock" labelKey="surveyTrigger.timingLabel" descriptionKey="surveyTrigger.timingDescription">
    <select class="select select-sm w-full" v-model="timing">
      <option v-for="key in surveyTimings" :key="key" :value="key">
        {{ t(`mapText.surveyTiming.${key}.label`) }}
      </option>
    </select>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { SurveyTimingType, SurveyTriggerType, surveyTimings } from '@/types/OmikujiData'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: SurveyTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const timing = computed({
    get: () => props.modelValue.timing,
    set: (value: SurveyTimingType) => {
      if (!props.selectedItemKey) return
      updateEventProperty('surveys', props.selectedItemKey, 'trigger', { ...props.modelValue, timing: value })
    },
  })
</script>
