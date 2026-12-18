<!-- src/editor/assets/placeholders/PlaceholderInputMode.vue -->
<template>
  <div v-if="displayValues.length > 0" class="space-y-1 max-h-128 overflow-y-auto">
    <!-- 条件付きの値があるとき: 抽選のルールを明示 -->
    <!-- TODO:InformationCard を使って -->
    <div v-if="hasCondition" class="alert alert-info text-xs py-2">
      <p>{{ t('placeholder.conditionRule') }}</p>
    </div>
    <div v-for="(value, index) in displayValues" :key="index" class="card bg-base-100 p-2">
      <div class="flex flex-col sm:flex-row sm:items-center sm:gap-2">
        <!-- 重み (パーセンテージ表示) -->
        <div class="w-full sm:w-32">
          <label class="text-xs text-gray-500 mb-1 block">
            {{ t('placeholder.weightLabel') }} ({{ percentages[index] }}%)
          </label>
          <input
            type="number"
            :value="value.weight"
            @input="updateWeight(index, $event, handleUpdate)"
            min="0"
            class="input input-bordered input-sm w-full"
            :placeholder="t('placeholder.weightLabel')"
          />
        </div>

        <!-- 内容 -->
        <div class="flex-1">
          <label class="text-xs text-gray-500 mb-1 block">{{ t('placeholder.contentLabel') }}</label>
          <MessageTextDialog
            :model-value="value.content"
            single-line
            @update:model-value="updateContentText(index, $event, handleUpdate)"
          />
        </div>

        <!-- 複製・削除ボタン -->
        <div class="mt-2 sm:mt-0 sm:ml-auto">
          <MenuDropdown @duplicate="handleDuplicate(index)" @delete="handleRemove(index)" />
        </div>
      </div>

      <!-- 条件 (評価ブロックの式。入力が確定したとき(Enter・フォーカスを外す)に反映する) -->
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
      <button v-else type="button" class="btn btn-ghost btn-xs mt-1 self-start" @click="openConditions.add(index)">
        {{ t('placeholder.addCondition') }}
      </button>
    </div>
  </div>

  <!-- データが空であるとき -->
  <div v-else>
    <NoParamsCard :message="t('placeholder.emptyValues')" />
  </div>

  <IconButton action="addValue" size="sm" variant="neutral" block class="w-full mt-4" @click="addValue(handleUpdate)" />
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { WeightValueType, WeightValuesArrayType } from '@/types/OmikujiData'
  import { checkConditionSyntax } from '@/engine/VariablePlaceholder/ExpressionEngine'
  import { useWeightValueManagement } from '@/editor/helpers/shared/useWeightValueManagement'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import MenuDropdown from '@/editor/parts/MenuDropdown.vue'
  import MessageTextDialog from '@/editor/parts/MessageTextDialog/MessageTextDialog.vue'
  import IconButton from '@/editor/parts/IconButton.vue'

  const { t } = useI18n()

  const props = defineProps<{
    values: WeightValuesArrayType
  }>()

  const emit = defineEmits<{
    update: [values: WeightValuesArrayType]
  }>()

  const getValues = () => props.values

  const { displayValues, percentages, addValue, removeValue, duplicateValue, updateWeight } =
    useWeightValueManagement(getValues)

  // 条件(condition)付きの値があるか
  const hasCondition = computed(() => displayValues.value.some((value) => value.condition))

  // 条件の入力欄を開いている行(空の条件は保存されないので、開いた行を覚えておく)
  const openConditions = ref(new Set<number>())

  // 条件式の構文エラー(行ごと)。保存は止めず、赤枠とメッセージで知らせる
  const conditionErrors = computed(() =>
    displayValues.value.map((value) => (value.condition ? checkConditionSyntax(value.condition) !== null : false))
  )

  // 行の並びが変わるので、開いている行の記憶は捨てる(条件のある行は常に開いて表示される)
  const handleDuplicate = (index: number) => {
    openConditions.value.clear()
    duplicateValue(index, handleUpdate)
  }
  const handleRemove = (index: number) => {
    openConditions.value.clear()
    removeValue(index, handleUpdate)
  }

  // ストアには触れず、親（PlaceholderValuesEditor）に emit するだけ
  const handleUpdate = (newValues: WeightValuesArrayType) => {
    emit('update', newValues)
  }

  // 条件を更新する(空にしたら、条件なしに戻す)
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

  // MessageTextDialog は文字列を emit するので、Event 経由の updateContent は使えない
  const updateContentText = (index: number, content: string, emitUpdate: (values: WeightValuesArrayType) => void) => {
    const updated = [...props.values]
    const current = updated[index]
    updated[index] = typeof current === 'string' ? { content, weight: 1 } : { ...current, content }
    emitUpdate(updated)
  }
</script>
