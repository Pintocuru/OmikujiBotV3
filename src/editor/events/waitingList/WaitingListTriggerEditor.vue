<!-- src/editor/events/waitingList/WaitingListTriggerEditor.vue -->
<template>
  <SettingItem icon="Clock" labelKey="waitingListTrigger.label" descriptionKey="waitingListTrigger.description">
    <div class="flex flex-wrap gap-2">
      <label v-for="key in waitingListTimings" :key="key" class="cursor-pointer">
        <input type="checkbox" class="hidden" :checked="modelValue.timings.includes(key)" @change="toggle(key)" />
        <span
          class="badge badge-lg select-none"
          :class="modelValue.timings.includes(key) ? 'badge-primary' : 'badge-ghost'"
        >
          {{ t(`mapText.waitingListTiming.${key}.label`) }}
        </span>
      </label>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { WaitingListTriggerType, waitingListTimings } from '@/types/OmikujiData'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: WaitingListTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const toggle = (key: (typeof waitingListTimings)[number]) => {
    if (!props.selectedItemKey) return
    const set = new Set(props.modelValue.timings)
    if (set.has(key)) set.delete(key)
    else set.add(key)
    updateEventProperty('waitingList', props.selectedItemKey, 'trigger', { ...props.modelValue, timings: [...set] })
  }
</script>
