<!-- src/editor/parts/IconButton.vue -->
<template>
  <div :class="['tooltip', tooltipClass[tooltipPosition], block && 'w-full']" :data-tip="tip">
    <button type="button" :class="buttonClass" :aria-label="tip" :disabled="disabled" @click="$emit('click', $event)">
      <component :is="IconComponent" class="w-4 h-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { DaisyUIColorType } from '@/types/core'
  import type { commonMessages } from '@/i18n/editor/ja/common/CommonMessages'
  import { LucideIconName, resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'

  type CommonAction = keyof typeof commonMessages.common.actions

  const actionIcons: Partial<Record<CommonAction, LucideIconName>> = {
    add: 'Plus',
    addValue: 'Plus',
    delete: 'Trash2',
    duplicate: 'CopyPlus',
    copyJson: 'Copy',
    pasteJson: 'ClipboardPaste',
    open: 'ExternalLink',
    unlink: 'Unlink',
    stop: 'Square',
    drawTest: 'Dices',
    edit: 'Pencil',
    moveUp: 'ArrowUp',
    moveDown: 'ArrowDown',
    regenerate: 'RefreshCw',
    clear: 'Eraser',
  }

  // Tailwind が拾えるよう、クラス名は完全な文字列で書く(動的に組み立てない)
  const solidClass: Record<DaisyUIColorType | 'ghost', string> = {
    ghost: 'btn-ghost',
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    accent: 'btn-accent',
    neutral: 'btn-neutral',
    info: 'btn-info',
    success: 'btn-success',
    warning: 'btn-warning',
    error: 'btn-error',
  }
  const outlineClass: Record<DaisyUIColorType | 'ghost', string> = {
    ghost: 'btn-outline',
    primary: 'btn-outline btn-primary',
    secondary: 'btn-outline btn-secondary',
    accent: 'btn-outline btn-accent',
    neutral: 'btn-outline btn-neutral',
    info: 'btn-outline btn-info',
    success: 'btn-outline btn-success',
    warning: 'btn-outline btn-warning',
    error: 'btn-outline btn-error',
  }
  const sizeClass = { xs: 'btn-xs', sm: 'btn-sm' } as const
  const tooltipClass = {
    top: 'tooltip-top',
    bottom: 'tooltip-bottom',
    left: 'tooltip-left',
    right: 'tooltip-right',
  } as const

  const props = withDefaults(
    defineProps<{
      action: CommonAction
      icon?: LucideIconName
      size?: 'xs' | 'sm'
      variant?: DaisyUIColorType
      tipKey?: string
      disabled?: boolean
      outline?: boolean
      block?: boolean
      circle?: boolean
      tooltipPosition?: 'top' | 'bottom' | 'left' | 'right'
    }>(),
    { size: 'xs', tooltipPosition: 'top' }
  )

  defineEmits<{ click: [event: MouseEvent] }>()

  const { t } = useI18n()
  const tip = computed(() => t(props.tipKey ?? `common.actions.${props.action}`))
  const IconComponent = computed(() => resolveLucideIcon(props.icon ?? actionIcons[props.action]))
  const buttonClass = computed(() => [
    'btn',
    (props.outline ? outlineClass : solidClass)[props.variant ?? 'ghost'],
    sizeClass[props.size],
    props.circle ? 'btn-circle' : props.block ? 'w-full' : 'btn-square',
  ])
</script>
