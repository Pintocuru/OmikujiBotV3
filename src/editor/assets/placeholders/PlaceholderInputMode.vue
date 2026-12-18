<!-- src/editor/assets/placeholders/PlaceholderInputMode.vue -->
<template>
  <div v-if="displayValues.length > 0" class="space-y-1 max-h-128 overflow-y-auto">
    <div v-if="hasCondition" class="alert alert-info text-xs py-2">
      <Info class="w-4 h-4 shrink-0" />
      <p>{{ t('placeholder.conditionRule') }}</p>
    </div>

    <div v-for="(value, index) in displayValues" :key="index" class="rounded-lg border border-base-300 bg-base-100 p-2">
      <div class="flex items-center gap-2">
        <!-- 重みと出現確率。行の左端なので、ツールチップは右に出す -->
        <div class="w-24 shrink-0">
          <div class="tooltip tooltip-right w-full" :data-tip="t('placeholder.weightTooltip')">
            <input
              type="number"
              :value="value.weight"
              min="1"
              class="input input-bordered input-sm w-full"
              :aria-label="t('placeholder.weightLabel')"
              @input="updateWeight(index, $event, handleUpdate)"
            />
          </div>
          <div
            class="tooltip tooltip-right flex items-center gap-1 text-xs text-base-content/60 tabular-nums"
            :data-tip="t('placeholder.percentTooltip')"
          >
            <ChartPie class="w-3 h-3" />
            {{ percentages[index] }}%
          </div>
        </div>

        <div class="min-w-0 flex-1" role="group" :aria-label="t('placeholder.contentLabel')">
          <MessageTextDialog
            :model-value="value.content"
            single-line
            @update:model-value="update(index, { content: $event })"
          />
        </div>

        <!-- 行の右端のボタンは、ツールチップを左に出す -->
        <div
          class="tooltip tooltip-left"
          :data-tip="hasValueCondition(value) ? t('placeholder.conditionLabel') : t('placeholder.addCondition')"
        >
          <button
            type="button"
            class="btn btn-ghost btn-square btn-sm"
            :class="{ 'text-primary': isConditionVisible(index, value) }"
            :aria-label="t('placeholder.addCondition')"
            :aria-pressed="isConditionVisible(index, value)"
            @click="toggleCondition(index, value)"
          >
            <Settings2 class="w-4 h-4" />
          </button>
        </div>
        <MenuDropdown @duplicate="handleDuplicate(index)" @delete="handleRemove(index)" />
      </div>

      <div v-if="isConditionVisible(index, value)" class="mt-2">
        <label
          class="mb-1 flex items-center gap-1 text-xs text-base-content/60"
          :for="`placeholder-condition-${index}`"
        >
          <ListFilter class="w-3.5 h-3.5" />
          {{ t('placeholder.conditionLabel') }}
        </label>
        <input
          :id="`placeholder-condition-${index}`"
          type="text"
          :value="value.condition ?? ''"
          class="input input-bordered input-sm w-full font-mono"
          :class="{ 'input-error': conditionErrors[index] }"
          :placeholder="t('placeholder.conditionPlaceholder')"
          @change="updateCondition(index, ($event.target as HTMLInputElement).value)"
        />
        <p v-if="conditionErrors[index]" class="mt-1 flex items-start gap-1 text-xs text-error">
          <TriangleAlert class="w-3.5 h-3.5 mt-0.5 shrink-0" />
          {{ t('placeholder.conditionSyntaxError') }}
        </p>
      </div>
    </div>
  </div>
  <div v-else>
    <NoParamsCard :message="t('placeholder.emptyValues')" />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { ChartPie, Info, ListFilter, Settings2, TriangleAlert } from '@lucide/vue'
  import type { WeightValueType, WeightValuesArrayType } from '@/types/OmikujiData'
  import { checkConditionSyntax } from '@/engine/VariablePlaceholder/ExpressionEngine'
  import { useWeightValueManagement } from '@/editor/helpers/shared/useWeightValueManagement'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import MenuDropdown from '@/editor/parts/MenuDropdown.vue'
  import MessageTextDialog from '@/editor/parts/MessageTextDialog/MessageTextDialog.vue'

  const { t } = useI18n()
  const props = defineProps<{ values: WeightValuesArrayType }>()
  const emit = defineEmits<{ update: [values: WeightValuesArrayType] }>()

  const { displayValues, percentages, removeValue, duplicateValue, updateWeight, updateValue } =
    useWeightValueManagement(() => props.values)

  const handleUpdate = (newValues: WeightValuesArrayType) => emit('update', newValues)
  const update = (index: number, updates: Partial<WeightValueType>) => updateValue(index, updates, handleUpdate)

  // 条件
  // 条件が入っている値は、入力欄を常に表示する。空の値は、ボタンで開いた行だけ表示する
  const openConditions = ref(new Set<number>())
  const hasValueCondition = (value: WeightValueType) => Boolean(value.condition)
  const isConditionVisible = (index: number, value: WeightValueType) =>
    hasValueCondition(value) || openConditions.value.has(index)
  const hasCondition = computed(() => displayValues.value.some(hasValueCondition))
  const conditionErrors = computed(() =>
    displayValues.value.map((value) => (value.condition ? checkConditionSyntax(value.condition) !== null : false))
  )

  const toggleCondition = (index: number, value: WeightValueType) => {
    // 条件が入っている間は、閉じられない(条件を消したいときは、入力欄を空にする)
    if (hasValueCondition(value)) return
    if (openConditions.value.has(index)) openConditions.value.delete(index)
    else openConditions.value.add(index)
  }
  // 空にすると、条件のキーごと取り除かれる(スキーマ側でも整える)
  const updateCondition = (index: number, condition: string) =>
    update(index, { condition: condition.trim() || undefined })

  // 行の追加・削除で番号がずれるので、開いた状態は一度リセットする
  const handleDuplicate = (index: number) => {
    openConditions.value.clear()
    duplicateValue(index, handleUpdate)
  }
  const handleRemove = (index: number) => {
    openConditions.value.clear()
    removeValue(index, handleUpdate)
  }
</script>
