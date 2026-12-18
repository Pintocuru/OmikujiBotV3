<!-- src/editor/content/components/connections/EventLane.vue -->
<!-- イベント: 発動順(upstream スロットに出す) → 自分 → みくじ箱(子)。孫にあたるシナリオは出さない(親・自分・子の3点で見る) -->
<template>
  <LaneLayout :upstreamLabel="t('connections.eventOrderLabel')" :downstreamLabel="t('categories.mikuji.label')">
    <template #upstream>
      <!-- 発動順(カテゴリ内の並び順) -->
      <EventOrderControl />
      <div v-if="unreachableWarning" class="alert alert-warning w-auto px-3 py-2 text-sm">
        <TriangleAlert class="h-4 w-4 shrink-0" />
        <span>
          <span class="font-bold">{{ t('connections.unreachableOmikuji') }}</span>
          <span class="block text-xs">{{ unreachableWarningReason }}</span>
        </span>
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
      <LaneNotice v-else>
        <span v-if="mikujiKey" class="badge badge-warning">{{ t('connections.boxMissing', { key: mikujiKey }) }}</span>
        <span class="text-sm">{{ t('connections.noBoxHint') }}</span>
        <button class="btn btn-sm btn-neutral" @click="pickerOpen = true">{{ t('connections.chooseBox') }}</button>
        <button class="btn btn-sm btn-outline" @click="createAndConnect">
          {{ t('common.actions.createMikujiBox') }}
        </button>
      </LaneNotice>
    </template>

    <MikujiPickerDialog v-model:open="pickerOpen" :selectedKey="mikujiKey || undefined" @select="onSelectBox" />
  </LaneLayout>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { ArrowLeftRight, TriangleAlert } from '@lucide/vue'
  import type { CommentEventType, EventCategoryType } from '@/types/OmikujiData'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useGetEventData } from '@/editor/stores/useGetEventData'
  import { useGetAssetData } from '@/editor/stores/useGetAssetData'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import MikujiPickerDialog from './MikujiPickerDialog.vue'
  import LaneLayout from './LaneLayout.vue'
  import LaneNotice from './LaneNotice.vue'
  import EventOrderControl from './EventOrderControl.vue'
  import LinkGroup from '@/editor/helpers/referenceGraph/LinkGroup.vue'
  import { findUnreachableCommentEventWarning } from '../../composables/unreachableCommentEvent'
  import type { LinkItem } from '@/editor/helpers/referenceGraph/types'

  const { t } = useI18n()
  const { selectedCategory, selectedItemKey } = storeToRefs(useNavigationStore())
  const { getEvent, getEvents } = useGetEventData()
  const { getAsset } = useGetAssetData()
  const { updateEvent, addAsset } = useOmikujiStore()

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

  const unreachableWarning = computed(() => {
    if (selectedCategory.value !== 'comments' || !event.value) return undefined
    const current = event.value as CommentEventType
    const events = getEvents('comments') as CommentEventType[]
    return findUnreachableCommentEventWarning(current, events, (item) => getAsset('mikuji', item.mikujiKey)?.omikuji)
  })

  const unreachableWarningReason = computed(() => {
    const warning = unreachableWarning.value
    if (!warning) return ''
    return warning.kind === 'blocksLater'
      ? t('connections.unreachableOmikujiBlocksLater')
      : t('connections.unreachableOmikujiBlockedByEarlier', { name: warning.blockerName })
  })

  /** イベントのみくじ箱を切り替える('' で接続解除) */
  const onSelectBox = (key: string) => {
    if (!event.value) return
    updateEvent(selectedCategory.value as EventCategoryType, event.value.id, { mikujiKey: key })
  }

  /** 新しいみくじ箱を作成して、すぐ接続する */
  const createAndConnect = () => onSelectBox(addAsset('mikuji'))
</script>
