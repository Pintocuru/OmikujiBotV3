<!-- src/editor/events/trigger/TriggerSyoken.vue -->
<template>
  <SettingItem
    icon="UserPlus"
    labelKey="triggerSyoken.label"
    descriptionKey="triggerSyoken.description"
    infoKey="triggerSyoken.info"
    :infoUrl="TRIGGER_CHECKER_SYOKEN_HELP_URL"
  >
    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        v-for="option in syokenConditions"
        :key="option"
        class="badge badge-sm cursor-pointer select-none"
        :class="modelValue.includes(option) ? 'badge-secondary' : 'badge-ghost'"
        :aria-pressed="modelValue.includes(option)"
        @click="toggleOption(option)"
      >
        {{ t(`mapText.syokenCondition.${option}.label`) }}
      </button>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { syokenConditions } from '@/types/engine/trigger/SyokenCondition'
  import { SyokenConditionType } from '@/types/engine/trigger'
  import { TRIGGER_CHECKER_SYOKEN_HELP_URL } from '@/editor/constants/docsUrl'

  const props = defineProps<{
    modelValue: SyokenConditionType[]
  }>()

  const { t } = useI18n()
  const emit = defineEmits<{
    'update:modelValue': [value: SyokenConditionType[]]
  }>()

  // オプションの切り替え
  const toggleOption = (value: SyokenConditionType) => {
    const index = props.modelValue.indexOf(value)
    const newValue = index > -1 ? props.modelValue.filter((_, i) => i !== index) : [...props.modelValue, value]

    emit('update:modelValue', newValue)
  }
</script>
