<!-- src/common/ErrorInfo/ConnectionStatusIndicator.vue -->
<template>
  <Transition name="fade">
    <div
      v-if="isVisible"
      class="fixed top-4 right-4 z-50 flex max-w-sm items-start gap-2 px-3 py-2 shadow-md text-sm font-medium bg-base-200/80 backdrop-blur-sm select-none"
      :class="[badgeClass, badge.detail ? 'rounded-2xl' : 'rounded-full items-center']"
    >
      <component :is="icon" class="w-4 h-4 shrink-0" :class="{ 'animate-spin': badge.kind === 'connecting' }" />
      <div class="flex flex-col gap-0.5">
        <span>{{ badge.label }}</span>
        <span v-if="badge.detail" class="text-xs font-normal opacity-80">{{ badge.detail }}</span>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
  import { computed, onUnmounted, ref, watch } from 'vue'
  // TODO(lucide): AlertTriangle は旧名の別名 (src/common/LucideIcon/useLucideIcon.ts の TODO を参照)
  import { AlertTriangle, Loader, Wifi, WifiOff } from '@lucide/vue'
  import type { AppStatus, HttpStatus, ReceiveStatus } from '@/types/core'
  import { resolveConnectionBadge, type ConnectionBadgeKind } from './connectionBadge'

  // status は表示の状態、receive は受信の状態、http は HTTP の状態 (層ごとに独立。省略時は「問題なし」扱い)
  const props = withDefaults(
    defineProps<{
      status: AppStatus
      receive?: ReceiveStatus
      http?: HttpStatus
      isFile?: boolean
      mismatches?: string[]
    }>(),
    { receive: 'connected', http: 'unknown', isFile: false, mismatches: () => [] }
  )

  const badge = computed(() =>
    resolveConnectionBadge({
      status: props.status,
      receive: props.receive,
      http: props.http,
      isFile: props.isFile,
      mismatches: props.mismatches,
    })
  )

  const BADGE_STYLE: Record<ConnectionBadgeKind, { icon: typeof Wifi; badgeClass: string }> = {
    connecting: { icon: Loader, badgeClass: 'text-warning border border-warning/40' },
    connected: { icon: Wifi, badgeClass: 'text-success border border-success/40' },
    'receive-lost': { icon: WifiOff, badgeClass: 'text-error border border-error/40' },
    'http-limited': { icon: AlertTriangle, badgeClass: 'text-warning border border-warning/40' },
    error: { icon: WifiOff, badgeClass: 'text-error border border-error/40' },
    'data-mismatch': { icon: AlertTriangle, badgeClass: 'text-error border border-error/40' },
  }
  const icon = computed(() => BADGE_STYLE[badge.value.kind].icon)
  const badgeClass = computed(() => BADGE_STYLE[badge.value.kind].badgeClass)

  // autoHideMs のあるバッジは、その時間で消す。バッジの種類が変わったら出し直す
  const hidden = ref(false)
  let hideTimer: ReturnType<typeof setTimeout> | null = null

  const clearHideTimer = () => {
    if (hideTimer) clearTimeout(hideTimer)
    hideTimer = null
  }

  watch(
    () => badge.value.kind,
    () => {
      clearHideTimer()
      hidden.value = false
      const { autoHideMs } = badge.value
      if (autoHideMs) hideTimer = setTimeout(() => (hidden.value = true), autoHideMs)
    },
    { immediate: true }
  )
  onUnmounted(clearHideTimer)

  const isVisible = computed(() => !hidden.value)
</script>

<style scoped>
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.4s ease;
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
</style>
