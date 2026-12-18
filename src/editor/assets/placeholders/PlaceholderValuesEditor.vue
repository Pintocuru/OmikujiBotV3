<!-- src/editor/assets/placeholders/PlaceholderValuesEditor.vue -->
<template>
  <div class="space-y-2">
    <div class="flex items-center justify-end gap-2">
      <span class="mr-auto text-xs text-base-content/60 tabular-nums">
        {{ t('placeholder.dataCount', { count: modelValue.values.length }) }}
      </span>
      <IconButton action="addValue" size="sm" variant="neutral" @click="handleAddValue" />
      <PlaceholderPreview v-if="modelValue.values.length > 0" :values="modelValue.values" />
      <PlaceholderTextMode :initialValues="modelValue.values" @save="handleValuesUpdate" />
    </div>
    <PlaceholderInputMode :values="modelValue.values" @update="handleValuesUpdate" />
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { type PlaceholderType, type WeightValuesArrayType, WeightValueSchema } from '@/types/OmikujiData'
  import IconButton from '@/editor/parts/IconButton.vue'
  import PlaceholderInputMode from './PlaceholderInputMode.vue'
  import PlaceholderTextMode from './PlaceholderTextMode.vue'
  import PlaceholderPreview from './PlaceholderPreview.vue'

  const { t } = useI18n()
  const props = defineProps<{ modelValue: PlaceholderType }>()
  const emit = defineEmits<{ 'update:modelValue': [value: PlaceholderType] }>()

  const emitUpdatedValues = (values: WeightValuesArrayType) => {
    if (!props.modelValue) return
    emit('update:modelValue', { ...props.modelValue, values })
  }
  const handleValuesUpdate = (values: WeightValuesArrayType) => emitUpdatedValues(values)
  const handleAddValue = () => emitUpdatedValues([...props.modelValue.values, WeightValueSchema.parse({})])
</script>
