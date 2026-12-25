<!-- src/editor/events/trigger/TriggerTimeRange.vue -->
<template>
  <SettingItem icon="Clock" labelKey="triggerTimeRange.label" descriptionKey="triggerTimeRange.description">
    <div class="flex items-center gap-2">
      <label class="flex flex-1 flex-col gap-1">
        <span class="text-xs opacity-70">{{ t('triggerTimeRange.start') }}</span>
        <select :value="modelValue.start" class="select select-sm w-full" @change="update('start', $event)">
          <option v-for="hour in hours" :key="hour" :value="hour">{{ formatHour(hour) }}</option>
        </select>
      </label>
      <span class="pt-5">〜</span>
      <label class="flex flex-1 flex-col gap-1">
        <span class="text-xs opacity-70">{{ t('triggerTimeRange.end') }}</span>
        <select :value="modelValue.end" class="select select-sm w-full" @change="update('end', $event)">
          <option v-for="hour in hours" :key="hour" :value="hour">{{ formatHour(hour) }}</option>
        </select>
      </label>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import type { TriggerTimeRangeType } from '@/types/OmikujiData/events/CommentTriggerSchema'

  const { t } = useI18n()
  const props = defineProps<{ modelValue: TriggerTimeRangeType }>()
  const emit = defineEmits<{ 'update:modelValue': [value: TriggerTimeRangeType] }>()

  const hours = Array.from({ length: 24 }, (_, hour) => hour)
  const formatHour = (hour: number) => `${String(hour).padStart(2, '0')}:00`

  const update = (field: keyof TriggerTimeRangeType, event: Event) => {
    const value = Number((event.target as HTMLSelectElement).value)
    emit('update:modelValue', { ...props.modelValue, [field]: value })
  }
</script>
