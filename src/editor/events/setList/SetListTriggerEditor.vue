<!-- src/editor/events/setList/SetListTriggerEditor.vue -->
<template>
  <SettingItem icon="Clock" labelKey="setListTrigger.label" descriptionKey="setListTrigger.description">
    <IconCheckGroup v-model="timings" i18n-prefix="mapText.setListTiming" :icons="timingIcons" :keys="setListTimings" />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconCheckGroup from '@/editor/parts/IconCheckGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import { SetListTimingType, SetListTriggerType, setListTimings } from '@/types/OmikujiData'

  const props = defineProps<{
    modelValue: SetListTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const timingIcons: Record<SetListTimingType, LucideIconName> = {
    request: 'Music',
    completed: 'Flag',
  }

  const timings = computed<SetListTimingType[]>({
    get: () => props.modelValue.timings,
    set: (value) => {
      if (!props.selectedItemKey) return
      updateEventProperty('setList', props.selectedItemKey, 'trigger', { ...props.modelValue, timings: value })
    },
  })
</script>
