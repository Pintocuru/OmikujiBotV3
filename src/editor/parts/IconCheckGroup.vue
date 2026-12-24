<!-- src/editor/parts/IconCheckGroup.vue -->
<template>
  <div class="flex flex-wrap gap-1" role="group" :aria-label="ariaLabel">
    <IconOptionButton
      v-for="key in keys"
      :key="key"
      role="checkbox"
      :icon="icons[key]"
      :label="t(`${i18nPrefix}.${key}.label`)"
      :description="t(`${i18nPrefix}.${key}.description`)"
      :selected="modelValue.includes(key)"
      @click="toggle(key)"
    />
  </div>
</template>

<script setup lang="ts" generic="K extends string">
  import { useI18n } from 'vue-i18n'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import IconOptionButton from '@/editor/parts/IconOptionButton.vue'

  defineProps<{
    i18nPrefix: string
    icons: Record<K, LucideIconName>
    keys: readonly K[]
    ariaLabel?: string
  }>()

  const { t } = useI18n()
  const modelValue = defineModel<K[]>({ required: true })

  const toggle = (key: K) => {
    modelValue.value = modelValue.value.includes(key)
      ? modelValue.value.filter((k) => k !== key)
      : [...modelValue.value, key]
  }
</script>
