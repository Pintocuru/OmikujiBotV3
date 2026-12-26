<!-- src/editor/events/service/ServiceTriggerCondition.vue -->
<template>
  <SettingItem :icon="icon" :label="label" :description="description">
    <!-- 比較方法 -->
    <div class="pb-2">
      <IconRadioGroup
        v-model="comparison"
        i18n-prefix="mapText.serviceCondition"
        :icons="comparisonIcons"
        :keys="comparisonOptions"
        color="secondary"
      />
    </div>

    <!-- 数値入力（特定の比較方法のみ） -->
    <div v-if="needsValue" class="flex flex-wrap gap-2">
      <input
        type="number"
        :value="modelValue && 'value' in modelValue ? modelValue.value : undefined"
        @change="onValueChange"
        min="0"
        class="input input-sm flex-1"
        :placeholder="valuePlaceholder"
      />
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { normalizeNumberInput } from '@/editor/events/normalizeNumberInput'
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'

  import SettingItem from '@/editor/parts/SettingItem.vue'
  import {
    isServiceValueComparison,
    ServiceComparisonConditionType,
    ServiceConditionType,
    serviceConditions,
  } from '@/types/OmikujiData'
  import { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue?: ServiceConditionType
    label: string
    description: string
    hasPeak: boolean
    icon?: LucideIconName
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: ServiceConditionType]
  }>()

  // 初期値生成
  const defaultCondition = (): ServiceConditionType => ({ comparison: 'changed' })

  // 初回だけ初期値を emit
  if (!props.modelValue) {
    emit('update:modelValue', defaultCondition())
  }

  // 選択肢（hasPeak が false の場合は greaterThanPeak を除外）
  const comparisonOptions = computed(() =>
    props.hasPeak ? serviceConditions : serviceConditions.filter((condition) => condition !== 'greaterThanPeak')
  )

  const needsValue = computed(() => isServiceValueComparison(props.modelValue?.comparison ?? ''))

  const valuePlaceholder = computed(() => {
    const comparison = props.modelValue?.comparison
    switch (comparison) {
      case 'lowerBound':
        return t('serviceTrigger.placeholder.lowerBound')
      case 'upperBound':
        return t('serviceTrigger.placeholder.upperBound')
      case 'equal':
        return t('serviceTrigger.placeholder.equal')
      case 'loop':
        return t('serviceTrigger.placeholder.loop')
      default:
        return t('serviceTrigger.placeholder.default')
    }
  })

  const comparisonIcons: Record<ServiceComparisonConditionType, LucideIconName> = {
    changed: 'RefreshCw',
    increased: 'TrendingUp',
    decreased: 'TrendingDown',
    greaterThanPeak: 'Trophy',
    lowerBound: 'ArrowUpToLine',
    upperBound: 'ArrowDownToLine',
    equal: 'Equal',
    loop: 'Repeat',
  }
  const comparison = computed<ServiceComparisonConditionType | ''>({
    get: () => props.modelValue?.comparison ?? 'changed',
    set: (value) => {
      if (value !== '') updateField('comparison', value)
    },
  })

  const onValueChange = (event: Event) => {
    const current = props.modelValue && 'value' in props.modelValue ? props.modelValue.value : 0
    updateField('value', normalizeNumberInput(event, current))
  }

  const updateField = (field: 'comparison' | 'value', value: string | number) => {
    const current = props.modelValue ?? defaultCondition()
    const currentValue = 'value' in current ? current.value : 0

    if (field === 'comparison') {
      // value が必要な comparison だけ value を持つ(切り替え前の値は引き継ぐ)
      const comparison = value as ServiceComparisonConditionType
      emit(
        'update:modelValue',
        isServiceValueComparison(comparison) ? { comparison, value: currentValue } : { comparison }
      )
      return
    }

    // field === 'value': value が必要な comparison のときだけ更新する
    if (isServiceValueComparison(current.comparison)) {
      emit('update:modelValue', { comparison: current.comparison, value: Number(value) })
    }
  }
</script>
