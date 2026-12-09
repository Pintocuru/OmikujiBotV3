<!-- src/ui/counter/CookieCounter/editor/CounterColorEditor.vue -->
<template>
  <SettingItem labelKey="uiSettings.common.color.label" descriptionKey="uiSettings.common.color.description">
    <div class="flex flex-col gap-3">
      <div v-for="(color, index) in colors" :key="index" class="flex items-start gap-2">
        <span class="badge badge-neutral mt-4">{{ index + 1 }}</span>
        <div class="flex-1">
          <ColorPicker :modelValue="color" @update:modelValue="(val) => updateAt(index, val)" />
        </div>
        <IconButton
          action="delete"
          size="sm"
          tip-key="uiSettings.cookieCounter.color.remove"
          class="mt-3"
          :disabled="colors.length <= 1"
          @click="removeAt(index)"
        />
      </div>

      <IconButton
        action="add"
        size="sm"
        outline
        tip-key="uiSettings.cookieCounter.color.add"
        class="self-start"
        :disabled="colors.length >= maxColors"
        @click="add"
      />
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { CharacterColorSchema, type CharacterColorType } from '@/types/OmikujiData/'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import ColorPicker from '@/editor/parts/ColorPicker/ColorPicker.vue'
  import IconButton from '@/editor/parts/IconButton.vue'

  const props = defineProps<{
    colors: CharacterColorType[]
  }>()

  const emit = defineEmits<{
    'update:colors': [value: CharacterColorType[]]
  }>()

  const { t } = useI18n()

  const maxColors = 8

  const updateAt = (index: number, value: CharacterColorType) =>
    emit(
      'update:colors',
      props.colors.map((c, i) => (i === index ? value : c))
    )

  const removeAt = (index: number) =>
    emit(
      'update:colors',
      props.colors.filter((_, i) => i !== index)
    )

  // 追加する色は、最後の色をコピーする
  const add = () =>
    emit('update:colors', [...props.colors, { ...(props.colors.at(-1) ?? CharacterColorSchema.parse({})) }])
</script>
