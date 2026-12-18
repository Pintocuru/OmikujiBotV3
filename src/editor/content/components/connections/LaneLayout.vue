<!-- src/editor/content/components/connections/LaneLayout.vue -->
<!-- 親(参照元) → 自分(現在のアイテム) → 子(参照先)。左右の列は上揃えにし、ラベルの位置を統一する。 -->
<template>
  <div
    class="grid grid-cols-1 gap-y-2 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-start md:gap-x-3 md:gap-y-0"
  >
    <!-- 親 -->
    <div v-if="$slots.upstream" class="order-1 flex min-w-0 flex-col gap-1 md:col-start-1 md:items-end">
      <span class="min-h-5 text-xs font-bold opacity-70 md:text-right">{{ upstreamLabel }}</span>
      <div class="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-2 md:justify-end">
        <slot name="upstream" />
      </div>
    </div>

    <!-- モバイル用: 親から自分への流れ -->
    <div v-if="$slots.upstream" class="order-2 text-center text-xl leading-none md:hidden" aria-hidden="true">↓</div>

    <!-- 自分 -->
    <div class="order-3 flex min-w-0 flex-col items-center gap-1 md:col-start-2 md:row-start-1">
      <span class="min-h-5 text-xs font-bold opacity-70">{{ selfLabel }}</span>
      <div class="flex min-w-0 items-center gap-2 text-xl">
        <span v-if="$slots.upstream" class="hidden md:inline" aria-hidden="true">→</span>
        <ItemSwitcher />
        <span v-if="$slots.downstream" class="hidden md:inline" aria-hidden="true">→</span>
      </div>
    </div>

    <!-- モバイル用: 自分から子への流れ -->
    <div v-if="$slots.downstream" class="order-4 text-center text-xl leading-none md:hidden" aria-hidden="true">↓</div>

    <!-- 子 -->
    <div v-if="$slots.downstream" class="order-5 flex min-w-0 flex-col gap-1 md:col-start-3 md:row-start-1">
      <span class="min-h-5 text-xs font-bold opacity-70">{{ downstreamLabel }}</span>
      <div class="flex min-w-0 flex-wrap items-start gap-x-2 gap-y-2">
        <slot name="downstream" />
      </div>
    </div>
  </div>

  <!-- ダイアログなど、レイアウトに載らないもの -->
  <slot />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import ItemSwitcher from './ItemSwitcher.vue'

  defineProps<{
    /** 親(参照元)の列のラベル。upstream スロットがあるとき出す */
    upstreamLabel?: string
    /** 子(参照先)の列のラベル。downstream スロットがあるとき出す */
    downstreamLabel?: string
  }>()

  const { t } = useI18n()
  const { selectedCategory } = storeToRefs(useNavigationStore())

  // 自分の列のラベルは、現在のカテゴリ名(イベント / みくじ箱 / シナリオ ...)
  const selfLabel = computed(() => t(`categories.${selectedCategory.value}.label`))
</script>
