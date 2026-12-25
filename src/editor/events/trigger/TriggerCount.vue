<!-- src/editor/events/trigger/TriggerCount.vue -->
<template>
  <SettingItem
    icon="Hash"
    labelKey="triggerCount.label"
    descriptionKey="triggerCount.description"
    infoKey="triggerCount.info"
    :infoUrl="TRIGGER_CHECKER_COUNT_HELP_URL"
  >
    <!-- 対象の値 -->
    <div class="flex flex-wrap gap-2 pb-2">
      <button
        type="button"
        v-for="value in countUnitConditions"
        :key="value"
        class="badge badge-sm cursor-pointer select-none"
        :class="modelValue?.unit === value ? 'badge-secondary' : 'badge-ghost'"
        :aria-pressed="modelValue?.unit === value"
        @click="updateField('unit', value)"
      >
        {{ t(`mapText.countUnit.${value}.label`) }}
      </button>
    </div>

    <div class="flex flex-wrap gap-2">
      <!-- 比較方法 -->
      <select
        :value="modelValue?.comparison"
        @change="updateField('comparison', ($event.target as HTMLSelectElement).value)"
        class="select select-sm flex-1"
      >
        <option v-for="value in countComparisonConditions" :key="value" :value="value">
          {{ t(`mapText.countComparison.${value}.label`) }}
        </option>
      </select>

      <!-- 数値 -->
      <input
        type="number"
        :value="modelValue?.value"
        @change="onValueChange"
        min="0"
        class="input input-sm flex-1"
        :placeholder="t('triggerCount.placeholder')"
      />
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { normalizeNumberInput } from '@/editor/events/normalizeNumberInput'
  import { useI18n } from 'vue-i18n'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { countComparisonConditions, countUnitConditions } from '@/types/engine/trigger/CountCondition'
  import { CountConditionType } from '@/types/engine/trigger'
  import { TRIGGER_CHECKER_COUNT_HELP_URL } from '@/editor/constants/docsUrl'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue?: CountConditionType
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: CountConditionType]
  }>()

  const onValueChange = (event: Event) => {
    updateField('value', String(normalizeNumberInput(event, props.modelValue?.value ?? 1)))
  }

  const updateField = (field: keyof CountConditionType, value: string) => {
    emit('update:modelValue', {
      ...props.modelValue,
      [field]: field === 'value' ? Number(value) : value,
    } as CountConditionType)
  }
</script>
