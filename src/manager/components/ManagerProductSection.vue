<!-- src/manager/components/ManagerProductSection.vue -->
<!-- Product プリセット (開発用)。本家と同じ一覧・操作メニュー (複製・改名・移動・削除) を、scope=product で使う -->
<template>
  <section class="mt-2 space-y-1 rounded-box border border-warning/50 p-1">
    <h3 class="flex items-center gap-1 px-1 text-xs font-bold">
      <Package class="w-3 h-3" />
      {{ t('manager.productPresets') }}
    </h3>
    <ManagerFileList scope="product" @opened="emit('opened')" />
  </section>
</template>

<script setup lang="ts">
  import { Package } from '@lucide/vue'
  import { useI18n } from 'vue-i18n'
  import ManagerFileList from './ManagerFileList.vue'

  const emit = defineEmits<{ opened: [] }>()
  const { t } = useI18n()
</script>
