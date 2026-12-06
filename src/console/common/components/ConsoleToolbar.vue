<!-- src/console/common/components/ConsoleToolbar.vue -->
<!-- 各画面の上部のツールバー: 読み込みの状態・自動更新・更新ボタン。画面ごとの操作は default スロットに入れる (開発用のボタンなど) -->
<template>
  <div class="flex flex-wrap items-center justify-end gap-3 px-4 pt-3">
    <slot />
    <ConnectionBadge :status="status" :lastLoadedAt="lastLoadedAt" />
    <label class="label cursor-pointer gap-2 text-sm" :title="t('common.toolbar.autoRefresh')">
      <Timer class="h-4 w-4" aria-hidden="true" />
      <input
        v-model="autoRefresh"
        type="checkbox"
        class="toggle toggle-sm toggle-primary"
        :aria-label="t('common.toolbar.autoRefresh')"
      />
    </label>
    <button
      class="btn btn-sm btn-neutral btn-square"
      :aria-label="t('common.toolbar.refresh')"
      :title="t('common.toolbar.refresh')"
      @click="emit('refresh')"
    >
      <RefreshCw class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { RefreshCw, Timer } from '@lucide/vue'
  import type { ConsoleStatus } from '@/console/types'
  import ConnectionBadge from './ConnectionBadge.vue'

  const { t } = useI18n()

  defineProps<{ status: ConsoleStatus; lastLoadedAt: number }>()
  const autoRefresh = defineModel<boolean>('autoRefresh', { required: true })
  const emit = defineEmits<{ refresh: [] }>()
</script>
