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
    <div class="pb-2">
      <IconRadioGroup
        v-model="unit"
        i18n-prefix="mapText.countUnit"
        :icons="countUnitIcons"
        :keys="countUnitConditions"
        color="secondary"
      />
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
  import { computed } from 'vue'
  import { normalizeNumberInput } from '@/editor/events/normalizeNumberInput'
  import { useI18n } from 'vue-i18n'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import {
    countComparisonConditions,
    countUnitConditions,
    CountUnitCondition,
  } from '@/types/engine/trigger/CountCondition'
  import { CountConditionType } from '@/types/engine/trigger'
  import { TRIGGER_CHECKER_COUNT_HELP_URL } from '@/editor/constants/docsUrl'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue?: CountConditionType
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: CountConditionType]
  }>()

  const countUnitIcons: Record<CountUnitCondition, LucideIconName> = {
    lc: 'MessagesSquare',
    tc: 'MessageSquare',
  }

  const unit = computed<CountUnitCondition | ''>({
    get: () => props.modelValue?.unit ?? '',
    set: (value) => {
      if (value === '') return
      updateField('unit', value)
    },
  })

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
