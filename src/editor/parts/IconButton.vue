<!-- src/editor/parts/IconButton.vue -->
<template>
  <div :class="['tooltip', `tooltip-${tooltipPosition}`, block && 'w-full']" :data-tip="tip">
    <button
      type="button"
      :class="buttonClass"
      :aria-label="tip"
      :disabled="disabled"
      @click="$emit('click', $event)"
    >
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

  const composer = useI18n()
  const { t } = composer
  const action = computed(() => props.action)
  const tip = computed(() => (props.tipKey ? composer.t(props.tipKey) : t(`common.actions.${action.value}`)))
  const IconComponent = computed(() => resolveLucideIcon(props.icon ?? actionIcons[props.action]))
  const buttonClass = computed(() => [
    'btn',
    props.outline ? 'btn-outline' : `btn-${props.variant ?? 'ghost'}`,
    `btn-${props.size}`,
    props.circle ? 'btn-circle' : props.block ? 'w-full' : 'btn-square',
  ])
</script>
