<!-- src/editor/events/trigger/TriggerServer.vue -->
<template>
  <SettingItem icon="Activity" labelKey="triggerServer.label" descriptionKey="triggerServer.description">
    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        v-for="option in options"
        :key="String(option)"
        class="badge badge-sm cursor-pointer select-none"
        :class="modelValue === option ? 'badge-secondary' : 'badge-ghost'"
        :aria-pressed="modelValue === option"
        @click="emit('update:modelValue', option)"
      >
        {{ t(`triggerServer.options.${option ? 'connected' : 'offline'}`) }}
      </button>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import SettingItem from '@/editor/parts/SettingItem.vue'

  defineProps<{
    modelValue: boolean
  }>()

  const { t } = useI18n()
  const options = [true, false] as const
  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
  }>()
</script>
