<!-- src/editor/events/survey/SurveyTriggerEditor.vue -->
<template>
  <SettingItem icon="Clock" labelKey="surveyTrigger.timingLabel" descriptionKey="surveyTrigger.timingDescription">
    <IconRadioGroup v-model="timing" i18n-prefix="mapText.surveyTiming" :icons="timingIcons" :keys="surveyTimings" />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import { SurveyTimingType, SurveyTriggerType, surveyTimings } from '@/types/OmikujiData'

  const props = defineProps<{
    modelValue: SurveyTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const timingIcons: Record<SurveyTimingType, LucideIconName> = {
    start: 'Play',
    update: 'RefreshCw',
    finish: 'Flag',
  }

  const timing = computed<SurveyTimingType | ''>({
    get: () => props.modelValue.timing,
    set: (value) => {
      if (!props.selectedItemKey || value === '') return
      updateEventProperty('surveys', props.selectedItemKey, 'trigger', { ...props.modelValue, timing: value })
    },
  })
</script>
