<!-- src/console/common/components/StatusNotice.vue -->
<!-- サーバーに接続できない / 読み込みに失敗した、ときの案内 -->
<template>
  <div v-if="compact && status === 'offline'" class="mx-4 mt-3">
    <div class="alert alert-warning gap-2 py-2 text-sm">
      <p class="font-bold">{{ t('shell.status.offlineTitle') }}</p>
      <p>{{ t('shell.status.offlineBody') }}</p>
    </div>
  </div>
  <div v-else-if="compact && status === 'error'" class="mx-4 mt-3">
    <div class="alert alert-error gap-2 py-2 text-sm">
      <p class="font-bold">{{ t('shell.status.errorTitle') }}</p>
      <p class="break-all">{{ errorMessage }}</p>
    </div>
  </div>
  <main v-else-if="status === 'offline'" class="mx-auto max-w-xl p-8">
    <div class="alert alert-warning flex-col items-start gap-2">
      <p class="font-bold">{{ t('shell.status.offlineTitle') }}</p>
      <p class="text-sm">{{ t('shell.status.offlineBody') }}</p>
    </div>
  </main>
  <main v-else-if="status === 'error'" class="mx-auto max-w-xl p-8">
    <div class="alert alert-error flex-col items-start gap-2">
      <p class="font-bold">{{ t('shell.status.errorTitle') }}</p>
      <p class="text-sm break-all">{{ errorMessage }}</p>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { ConsoleStatus } from '@/console/types'
  import { useI18n } from 'vue-i18n'

  defineProps<{ status: ConsoleStatus; errorMessage: string; compact?: boolean }>()
  const { t } = useI18n()
</script>
