<!-- src/editor/events/trigger/TriggerServer.vue -->
<template>
  <SettingItem icon="Activity" labelKey="triggerServer.label" descriptionKey="triggerServer.description">
    <div class="flex flex-wrap gap-2">
      <span
        v-for="option in serverConditions"
        :key="option"
        class="badge badge-sm cursor-pointer select-none"
        :class="modelValue === option ? 'badge-secondary' : 'badge-ghost'"
        @click="emit('update:modelValue', option)"
      >
        {{ t(`triggerServer.options.${option}`) }}
      </span>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { serverConditions, ServerConditionType } from '@/types/engine/trigger/ServerCondition'

  defineProps<{
    modelValue: ServerConditionType
  }>()

  const { t } = useI18n()
  const emit = defineEmits<{
    'update:modelValue': [value: ServerConditionType]
  }>()
</script>
