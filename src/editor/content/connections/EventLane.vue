<!-- src/editor/content/connections/EventLane.vue -->
<!-- イベント: 発動順(自分) → みくじ箱(子)。親はなし。孫にあたるシナリオは出さない(親・自分・子の3点で見る) -->
<template>
  <LaneLayout :downstreamLabel="t('categories.mikuji.label')">
    <template #upstream>
      <!-- 発動順(カテゴリ内の並び順) -->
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
          @click="moveEventOrder(-1)"
        >
          <ChevronUp class="h-4 w-4" />
        </button>
        <button
          type="button"
          class="btn btn-xs btn-square btn-ghost"
          :disabled="eventOrder.index >= eventOrder.total"
          :title="t('connections.eventOrderMoveDown')"
          :aria-label="t('connections.eventOrderMoveDown')"
          @click="moveEventOrder(1)"
        >
          <ChevronDown class="h-4 w-4" />
        </button>
      </div>
    </template>

    <template #downstream>
      <!-- みくじ箱の変更ボタン -->
      <div class="tooltip tooltip-bottom" :data-tip="t('connections.changeBox')">
        <button
          class="btn btn-sm btn-ghost btn-square"
          :aria-label="t('connections.changeBox')"
          @click="pickerOpen = true"
        >
          <ArrowLeftRight class="w-4 h-4" />
        </button>
      </div>

      <LinkGroup v-if="box" :items="boxItems" :loading="false" />

      <!-- 未接続 / 参照切れ -->
      <div v-else class="flex flex-wrap items-center gap-2 rounded-lg bg-neutral text-neutral-content px-3 py-2">
        <span v-if="mikujiKey" class="badge badge-warning">{{ t('connections.boxMissing', { key: mikujiKey }) }}</span>
        <span class="text-sm">{{ t('connections.noBoxHint') }}</span>
        <button class="btn btn-sm btn-neutral" @click="pickerOpen = true">{{ t('connections.chooseBox') }}</button>
        <button class="btn btn-sm btn-outline" @click="createAndConnect">
          {{ t('common.actions.createMikujiBox') }}
        </button>
      </div>
    </template>

    <MikujiPickerDialog v-model:open="pickerOpen" :selectedKey="mikujiKey || undefined" @select="onSelectBox" />
  </LaneLayout>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { ArrowLeftRight, ChevronDown, ChevronUp } from '@lucide/vue'
  import type { EventCategoryType } from '@/types/OmikujiData'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useGetEventData } from '@/editor/stores/useGetEventData'
  import { useGetAssetData } from '@/editor/stores/useGetAssetData'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import MikujiPickerDialog from './MikujiPickerDialog.vue'
  import LaneLayout from './LaneLayout.vue'
  import LinkGroup from '@/editor/helpers/referenceGraph/LinkGroup.vue'
  import type { LinkItem } from '@/editor/helpers/referenceGraph/types'

  const { t } = useI18n()
  const { selectedCategory, selectedItemKey } = storeToRefs(useNavigationStore())
  const { getEvent, getEvents } = useGetEventData()
  const { getAsset } = useGetAssetData()
  const { updateEvent, addAsset, reorderEvents } = useOmikujiStore()

  const pickerOpen = ref(false)

  const event = computed(() =>
    selectedItemKey.value
      ? (getEvent(selectedCategory.value as EventCategoryType, selectedItemKey.value) ?? null)
      : null
  )
  const mikujiKey = computed(() => event.value?.mikujiKey ?? '')
  const box = computed(() => (mikujiKey.value ? (getAsset('mikuji', mikujiKey.value) ?? null) : null))
  const boxItems = computed<LinkItem[]>(() =>
    box.value ? [{ category: 'mikuji', key: box.value.key, name: box.value.name || box.value.key }] : []
  )

  /** カテゴリ内の発動順(1始まり)。イベントが取れないときは null */
  const eventOrder = computed(() => {
    if (!event.value) return null
    const list = getEvents(selectedCategory.value as EventCategoryType)
    const index = list.findIndex((item) => item.id === event.value!.id)
    return index >= 0 ? { index: index + 1, total: list.length } : null
  })

  /** 発動順を1つ前後へ動かす(全体の並び替えはTOPページ・サイドバー) */
  const moveEventOrder = (direction: -1 | 1) => {
    if (!event.value) return
    const category = selectedCategory.value as EventCategoryType
    const ids = getEvents(category).map((item) => item.id)
    const index = ids.indexOf(event.value.id)
    const nextIndex = index + direction
    if (index < 0 || nextIndex < 0 || nextIndex >= ids.length) return
    ;[ids[index], ids[nextIndex]] = [ids[nextIndex], ids[index]]
    reorderEvents(category, ids)
  }

  /** イベントのみくじ箱を切り替える('' で接続解除) */
  const onSelectBox = (key: string) => {
    if (!event.value) return
    updateEvent(selectedCategory.value as EventCategoryType, event.value.id, { mikujiKey: key })
  }

  /** 新しいみくじ箱を作成して、すぐ接続する */
  const createAndConnect = () => onSelectBox(addAsset('mikuji'))
</script>
