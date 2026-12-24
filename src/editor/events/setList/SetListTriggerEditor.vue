<!-- src/editor/events/setList/SetListTriggerEditor.vue -->
<template>
  <SettingItem icon="Clock" labelKey="setListTrigger.label" descriptionKey="setListTrigger.description">
    <div class="flex flex-wrap gap-2">
      <label v-for="key in setListTimings" :key="key" class="cursor-pointer">
        <input type="checkbox" class="hidden" :checked="modelValue.timings.includes(key)" @change="toggle(key)" />
        <span
          class="badge badge-lg select-none"
          :class="modelValue.timings.includes(key) ? 'badge-primary' : 'badge-ghost'"
        >
          {{ t(`mapText.setListTiming.${key}.label`) }}
        </span>
      </label>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { SetListTriggerType, setListTimings } from '@/types/OmikujiData'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: SetListTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const toggle = (key: (typeof setListTimings)[number]) => {
    if (!props.selectedItemKey) return
    const set = new Set(props.modelValue.timings)
    if (set.has(key)) set.delete(key)
    else set.add(key)
    updateEventProperty('setList', props.selectedItemKey, 'trigger', { ...props.modelValue, timings: [...set] })
  }
</script>
