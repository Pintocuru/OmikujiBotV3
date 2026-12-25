<!-- src/editor/events/trigger/TriggerAccess.vue -->
<template>
  <SettingItem icon="UserSquare" labelKey="triggerAccess.label" descriptionKey="triggerAccess.description">
    <div class="flex flex-wrap gap-2">
      <button
        v-for="condition in accessConditions"
        :key="condition"
        type="button"
        :aria-pressed="(modelValue ?? []).includes(condition)"
        @click="toggleOption(condition)"
        class="badge cursor-pointer badge-sm select-none"
        :class="(modelValue ?? []).includes(condition) ? 'badge-secondary' : 'badge-ghost'"
      >
        {{ t(`triggerAccess.conditions.${condition}.label`) }}
      </button>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { accessConditions, AccessConditionType } from '@/types/engine/trigger'
  import SettingItem from '@/editor/parts/SettingItem.vue'

  const { t } = useI18n()

  const props = defineProps<{
    modelValue?: AccessConditionType[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: AccessConditionType[]]
  }>()

  // オプションの切り替え
  const toggleOption = (value: AccessConditionType) => {
    const current = props.modelValue ?? []
    const index = current.indexOf(value)
    const newValue = index > -1 ? current.filter((_, i) => i !== index) : [...current, value]

    emit('update:modelValue', newValue)
  }
</script>
