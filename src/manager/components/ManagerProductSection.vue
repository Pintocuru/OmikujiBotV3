<!-- src/manager/components/ManagerProductSection.vue -->
<!-- Product プリセット (開発用・読み取り専用)。操作メニューは置かない -->
<template>
  <section class="card bg-base-200 p-2 space-y-2 mt-2 border border-warning/50">
    <h3 class="flex items-center gap-1 text-xs font-bold">
      <Package class="w-3 h-3" />
      Product プリセット（開発用・読み込み専用）
    </h3>

    <div v-if="managerStore.productFiles.length > 0" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1">
      <div
        v-for="file in managerStore.productFiles"
        :key="file.name"
        class="flex items-center justify-between bg-base-300 rounded p-2 text-sm"
      >
        <div class="flex-1 min-w-0">
          <div class="font-medium truncate" :title="file.name">{{ file.name.replace(/\.json$/, '') }}</div>
          <div v-if="file.meta?.description" class="text-[10px] opacity-70 line-clamp-1">
            {{ file.meta.description }}
          </div>
          <div class="pt-1 text-xs">{{ formatFileDate(file.modified) }}</div>
        </div>
        <button
          class="btn btn-xs btn-primary ml-2 shrink-0"
          :disabled="managerStore.isLoading || managerStore.isAnyLoading"
          @click="onApply(file.name)"
        >
          <Download class="w-3 h-3" />
        </button>
      </div>
    </div>
    <div v-else class="text-xs opacity-70 text-center py-2">Product プリセットがありません</div>
  </section>
</template>

<script setup lang="ts">
  import { Download, Package } from '@lucide/vue'
  import { useManagerStore } from '@/manager/stores/useManagerStore'
  import { formatFileDate } from '@/manager/services/apiServiceUtils'

  const emit = defineEmits<{ opened: [] }>()
  const managerStore = useManagerStore()

  const onApply = async (name: string) => {
    if (await managerStore.applyProductFile(name)) emit('opened')
  }
</script>
