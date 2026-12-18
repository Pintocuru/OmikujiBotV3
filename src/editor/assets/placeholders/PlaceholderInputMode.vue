<!-- src/editor/assets/placeholders/PlaceholderInputMode.vue -->
<template>
  <div v-if="displayValues.length > 0" class="space-y-1 max-h-128 overflow-y-auto">
    <div v-if="hasCondition" class="alert alert-info text-xs py-2">
      <p>{{ t('placeholder.conditionRule') }}</p>
    </div>
    <div v-for="(value, index) in displayValues" :key="index" class="rounded-lg border border-base-300 bg-base-100 p-2">
      <div class="flex items-center gap-2">
        <div class="w-24 shrink-0">
          <label class="sr-only">{{ t('placeholder.weightLabel') }}</label>
          <input
            type="number"
            :value="value.weight"
            @input="updateWeight(index, $event, handleUpdate)"
            min="1"
            class="input input-bordered input-sm w-full"
            :aria-label="t('placeholder.weightLabel')"
            :title="`${t('placeholder.weightLabel')} (${percentages[index]}%)`"
          />
          <span class="text-xs text-base-content/60 tabular-nums">{{ percentages[index] }}%</span>
        </div>

        <div class="min-w-0 flex-1">
          <label class="sr-only">{{ t('placeholder.contentLabel') }}</label>
          <MessageTextDialog
            :model-value="value.content"
            single-line
            @update:model-value="updateContentText(index, $event, handleUpdate)"
          />
        </div>

        <button
          type="button"
          class="btn btn-ghost btn-square btn-sm"
          :class="{ 'text-primary': value.condition || openConditions.has(index) }"
          :aria-label="t('placeholder.addCondition')"
          :title="t('placeholder.addCondition')"
          @click="toggleCondition(index)"
        >
          <Settings2 class="w-4 h-4" />
        </button>
        <MenuDropdown @duplicate="handleDuplicate(index)" @delete="handleRemove(index)" />
      </div>

      <div v-if="value.condition || openConditions.has(index)" class="mt-2">
        <label class="text-xs text-gray-500 mb-1 block">{{ t('placeholder.conditionLabel') }}</label>
        <input
          type="text"
          :value="value.condition ?? ''"
          class="input input-bordered input-sm w-full font-mono"
          :class="{ 'input-error': conditionErrors[index] }"
          :placeholder="t('placeholder.conditionPlaceholder')"
          @change="updateCondition(index, ($event.target as HTMLInputElement).value)"
        />
        <p v-if="conditionErrors[index]" class="text-xs text-error mt-1">{{ t('placeholder.conditionSyntaxError') }}</p>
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
  import { Settings2 } from '@lucide/vue'
  import type { WeightValueType, WeightValuesArrayType } from '@/types/OmikujiData'
  import { checkConditionSyntax } from '@/engine/VariablePlaceholder/ExpressionEngine'
  import { useWeightValueManagement } from '@/editor/helpers/shared/useWeightValueManagement'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import MenuDropdown from '@/editor/parts/MenuDropdown.vue'
  import MessageTextDialog from '@/editor/parts/MessageTextDialog/MessageTextDialog.vue'

  const { t } = useI18n()
  const props = defineProps<{ values: WeightValuesArrayType }>()
  const emit = defineEmits<{ update: [values: WeightValuesArrayType] }>()
  const getValues = () => props.values
  const { displayValues, percentages, removeValue, duplicateValue, updateWeight } = useWeightValueManagement(getValues)
  const hasCondition = computed(() => displayValues.value.some((value) => value.condition))
  const openConditions = ref(new Set<number>())
  const conditionErrors = computed(() =>
    displayValues.value.map((value) => (value.condition ? checkConditionSyntax(value.condition) !== null : false))
  )

  const handleUpdate = (newValues: WeightValuesArrayType) => emit('update', newValues)
  const toggleCondition = (index: number) => {
    if (openConditions.value.has(index)) openConditions.value.delete(index)
    else openConditions.value.add(index)
  }
  const handleDuplicate = (index: number) => {
    openConditions.value.clear()
    duplicateValue(index, handleUpdate)
  }
  const handleRemove = (index: number) => {
    openConditions.value.clear()
    removeValue(index, handleUpdate)
  }
  const updateCondition = (index: number, condition: string) => {
    const updated = [...props.values]
    const current = updated[index]
    const next: WeightValueType = typeof current === 'string' ? { content: current, weight: 1 } : { ...current }
    const trimmed = condition.trim()
    if (trimmed) next.condition = trimmed
    else delete next.condition
    updated[index] = next
    handleUpdate(updated)
  }
  const updateContentText = (index: number, content: string, emitUpdate: (values: WeightValuesArrayType) => void) => {
    const updated = [...props.values]
    const current = updated[index]
    updated[index] = typeof current === 'string' ? { content, weight: 1 } : { ...current, content }
    emitUpdate(updated)
  }
</script>
