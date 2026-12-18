<!-- src/editor/assets/placeholders/PlaceholderValuesEditor.vue -->
<template>
  <div class="space-y-2">
    <div class="flex items-center justify-end gap-2">
      <span class="mr-auto inline-flex items-center gap-1 text-xs text-base-content/60 tabular-nums">
        <List class="w-3.5 h-3.5" />
        {{ t('placeholder.dataCount', { count: modelValue.values.length }) }}
      </span>
      <!-- 便利ツール -->
      <IconButton action="addValue" size="sm" variant="neutral" @click="handleAddValue" />
      <PlaceholderPreview v-if="modelValue.values.length > 0" :values="modelValue.values" />
      <PlaceholderTextMode :initialValues="modelValue.values" @save="updateValues" />
    </div>

    <!-- 入力モード -->
    <PlaceholderInputMode :values="modelValue.values" @update="updateValues" />
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { List } from '@lucide/vue'
  import { type PlaceholderType, type WeightValuesArrayType, WeightValueSchema } from '@/types/OmikujiData'
  import IconButton from '@/editor/parts/IconButton.vue'
  import PlaceholderInputMode from './PlaceholderInputMode.vue'
  import PlaceholderTextMode from './PlaceholderTextMode.vue'
  import PlaceholderPreview from './PlaceholderPreview.vue'

  const { t } = useI18n()
  const props = defineProps<{ modelValue: PlaceholderType }>()
  const emit = defineEmits<{ 'update:modelValue': [value: PlaceholderType] }>()

  const updateValues = (values: WeightValuesArrayType) => emit('update:modelValue', { ...props.modelValue, values })
  const handleAddValue = () => updateValues([...props.modelValue.values, WeightValueSchema.parse({})])
</script>
