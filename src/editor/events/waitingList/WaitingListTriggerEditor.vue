<!-- src/editor/events/waitingList/WaitingListTriggerEditor.vue -->
<template>
  <SettingItem icon="Clock" labelKey="waitingListTrigger.label" descriptionKey="waitingListTrigger.description">
    <IconCheckGroup
      v-model="timings"
      i18n-prefix="mapText.waitingListTiming"
      :icons="timingIcons"
      :keys="waitingListTimings"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconCheckGroup from '@/editor/parts/IconCheckGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import { WaitingListTimingType, WaitingListTriggerType, waitingListTimings } from '@/types/OmikujiData'

  const props = defineProps<{
    modelValue: WaitingListTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const timingIcons: Record<WaitingListTimingType, LucideIconName> = {
    added: 'UserPlus',
    turn: 'Play',
    completed: 'Flag',
    pending: 'Hourglass',
    canceled: 'Ban',
  }

  const timings = computed<WaitingListTimingType[]>({
    get: () => props.modelValue.timings,
    set: (value) => {
      if (!props.selectedItemKey) return
      updateEventProperty('waitingList', props.selectedItemKey, 'trigger', { ...props.modelValue, timings: value })
    },
  })
</script>
