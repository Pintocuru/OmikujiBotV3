<!-- src/editor/content/components/connections/EventOrderControl.vue -->
<!-- イベントの発動順(カテゴリ内の並び順)の表示と、1つ前後へ動かすボタン。全体の並び替えはTOPページ・サイドバー -->
<template>
  <div v-if="eventOrder" class="flex items-center gap-1">
    <span class="tooltip tooltip-bottom badge badge-outline" :data-tip="t('connections.eventOrderHint')">
      {{ t('connections.eventOrder', eventOrder) }}
    </span>
    <button
      type="button"
      class="btn btn-xs btn-square btn-ghost"
      :disabled="eventOrder.index <= 1"
      :title="t('connections.eventOrderMoveUp')"
      :aria-label="t('connections.eventOrderMoveUp')"
      @click="move(-1)"
    >
      <ChevronUp class="h-4 w-4" />
    </button>
    <button
      type="button"
      class="btn btn-xs btn-square btn-ghost"
      :disabled="eventOrder.index >= eventOrder.total"
      :title="t('connections.eventOrderMoveDown')"
      :aria-label="t('connections.eventOrderMoveDown')"
      @click="move(1)"
    >
      <ChevronDown class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { ChevronDown, ChevronUp } from '@lucide/vue'
  import type { EventCategoryType } from '@/types/OmikujiData'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useGetEventData } from '@/editor/stores/useGetEventData'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'

  const { t } = useI18n()
  const { selectedCategory, selectedItemKey } = storeToRefs(useNavigationStore())
  const { getEvent, getEvents } = useGetEventData()
  const { reorderEvents } = useOmikujiStore()

  const category = computed(() => selectedCategory.value as EventCategoryType)
  const event = computed(() =>
    selectedItemKey.value ? (getEvent(category.value, selectedItemKey.value) ?? null) : null
  )

  /** カテゴリ内の発動順(1始まり)。イベントが取れないときは null */
  const eventOrder = computed(() => {
    if (!event.value) return null
    const list = getEvents(category.value)
    const index = list.findIndex((item) => item.id === event.value!.id)
    return index >= 0 ? { index: index + 1, total: list.length } : null
  })

  /** 発動順を1つ前後へ動かす */
  const move = (direction: -1 | 1) => {
    if (!event.value) return
    const ids = getEvents(category.value).map((item) => item.id)
    const index = ids.indexOf(event.value.id)
    const nextIndex = index + direction
    if (index < 0 || nextIndex < 0 || nextIndex >= ids.length) return
    ;[ids[index], ids[nextIndex]] = [ids[nextIndex], ids[index]]
    reorderEvents(category.value, ids)
  }
</script>
