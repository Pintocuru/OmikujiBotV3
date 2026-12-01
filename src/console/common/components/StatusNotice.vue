<!-- src/console/common/components/StatusNotice.vue -->
<!-- サーバーに接続できない / 読み込みに失敗した、ときの案内 -->
<template>
  <main v-if="status === 'offline'" class="mx-auto max-w-xl p-8">
    <div class="alert alert-warning flex-col items-start gap-2">
      <p class="font-bold">{{ t('console.status.offlineTitle') }}</p>
      <p class="text-sm">{{ t('console.status.offlineBody') }}</p>
    </div>
  </main>
  <main v-else-if="status === 'error'" class="mx-auto max-w-xl p-8">
    <div class="alert alert-error flex-col items-start gap-2">
      <p class="font-bold">{{ t('console.status.errorTitle') }}</p>
      <p class="text-sm break-all">{{ errorMessage }}</p>
    </div>
  </main>
</template>

<script setup lang="ts">
  import { ConsoleStatus } from '@/console/types'
  import { useConsoleT } from '@/console/composables/useConsoleT'

  defineProps<{ status: ConsoleStatus; errorMessage: string }>()
  const t = useConsoleT()
</script>
