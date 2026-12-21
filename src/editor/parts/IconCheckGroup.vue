<!-- src/editor/parts/IconCheckGroup.vue -->
<template>
  <div class="flex flex-1 min-w-0" role="group" :aria-label="ariaLabel">
    <div
      v-for="key in keys"
      :key="key"
      class="tooltip flex-1 min-w-0"
      :data-tip="t(`${i18nPrefix}.${key}.description`)"
    >
      <button
        type="button"
        role="checkbox"
        :aria-checked="modelValue.includes(key)"
        class="flex flex-col items-center rounded-lg transition cursor-pointer w-full py-2"
        :class="
          modelValue.includes(key) ? 'bg-primary text-primary-content' : 'border-2 border-base-300 hover:border-primary'
        "
        @click="toggle(key)"
      >
        <div class="flex items-center justify-center w-6 h-6">
          <component :is="resolveLucideIcon(icons[key])" class="w-6 h-6" />
        </div>
        <span class="text-xs truncate">{{ t(`${i18nPrefix}.${key}.label`) }}</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts" generic="K extends string">
  import { useI18n } from 'vue-i18n'
  import { resolveLucideIcon, type LucideIconName } from '@/common/LucideIcon/useLucideIcon'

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
