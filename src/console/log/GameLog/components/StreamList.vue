<!-- src/console/log/GameLog/components/StreamList.vue -->
<!-- カレンダーで選んだ日の配信一覧 -->
<template>
  <RecordMenuList
    :title="t('gameLog.streams.title', { count: streams.length })"
    :emptyText="t('gameLog.streams.empty')"
    :items="streams"
    :itemKey="(stream) => stream.streamId"
    :isActive="(stream) => stream.streamId === selectedStreamId"
    @select="emit('select', $event.streamId)"
  >
    <template #item="{ item }">
      <span class="font-medium">
        {{ formatStreamId(item.streamId) }}
        <!-- 配信外の記録は、その日の分が1ファイルにまとまる -->
        <span
          v-if="isOffAirStreamId(item.streamId)"
          class="badge badge-ghost badge-sm ml-1 whitespace-nowrap opacity-70"
        >
          {{ t('common.toolbar.offAir') }}
        </span>
      </span>
      <span class="text-xs opacity-60">
        {{ t('common.toolbar.updatedAt', { time: formatDateTime(item.updatedAt) }) }}
      </span>
    </template>
    <template #actions="{ item }">
      <RowActionButton :label="t('gameLog.streams.deleteTooltip')" @click="emit('remove', item.streamId)">
        <X class="h-3 w-3" />
      </RowActionButton>
    </template>
  </RecordMenuList>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { X } from '@lucide/vue'
  import type { GameStateListItemType } from '@/types/api'
  import { isOffAirStreamId } from '@/common/StreamId'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import RecordMenuList from '@/console/common/components/RecordMenuList.vue'
  import RowActionButton from '@/console/common/components/RowActionButton.vue'

  const { t } = useI18n()
  const { formatDateTime, formatStreamId } = useConsoleFormat()
  defineProps<{
    streams: GameStateListItemType[]
    selectedStreamId: string | null
  }>()

  const emit = defineEmits<{
    select: [streamId: string]
    remove: [streamId: string]
  }>()
</script>
