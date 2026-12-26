<!-- src/editor/parts/IconRadioGroup.vue -->
<template>
  <div class="flex flex-wrap gap-1" role="radiogroup" :aria-label="ariaLabel">
    <IconOptionButton
      v-if="allowEmpty"
      role="radio"
      icon="Ban"
      :label="emptyLabel ?? t('common.none')"
      :selected="modelValue === ''"
      :compact="compact"
      :color="color"
      @click="modelValue = ''"
    />
    <IconOptionButton
      v-for="key in keys"
      :key="key"
      role="radio"
      :icon="icons[key]"
      :label="t(`${i18nBase(key)}.label`)"
      :description="t(`${i18nBase(key)}.description`)"
      :selected="modelValue === key"
      :compact="compact"
      :color="color"
      @click="modelValue = key"
    />
  </div>
</template>

<script setup lang="ts" generic="K extends string">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import IconOptionButton from '@/editor/parts/IconOptionButton.vue'

  const props = withDefaults(
    defineProps<{
      /** i18n キー接頭辞。`<prefix>.<key>.label` / `.description` を参照する */
      i18nPrefix: string
      /** キーごとに `<base>.label` / `.description` の base を変える(省略時は `<prefix>.<key>`) */
      i18nBaseOf?: (key: K) => string
      /** 言語非依存のアイコン定義 */
      icons: Partial<Record<K, LucideIconName>>
      keys: readonly K[]
      ariaLabel?: string
      allowEmpty?: boolean
      /** 省略時は t('common.none') */
      emptyLabel?: string
      /** この数(表示ボタン総数)を超えたら compact モード */
      compactThreshold?: number
      /** 選択時の色(IconOptionButton へ素通し) */
      color?: 'primary' | 'secondary'
    }>(),
    { allowEmpty: false, compactThreshold: 8, color: 'primary' }
  )

  const { t } = useI18n()

  const modelValue = defineModel<K | ''>({ required: true })

  const i18nBase = (key: K): string => props.i18nBaseOf?.(key) ?? `${props.i18nPrefix}.${key}`

  /** compact モード: ラベル非表示・余白縮小で 1 行に収めやすくする */
  const compact = computed(() => props.keys.length + (props.allowEmpty ? 1 : 0) > props.compactThreshold)
</script>
