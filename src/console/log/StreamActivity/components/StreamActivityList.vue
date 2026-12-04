<!-- src/console/log/StreamActivity/components/StreamActivityList.vue -->
<!-- 保存された配信 (枠) の一覧。選択と削除 (GameLog の StreamList と同じ流儀) -->
<template>
  <ul class="menu bg-base-200 rounded-box w-full gap-1">
    <li class="menu-title">配信 ({{ streams.length }})</li>
    <li v-if="streams.length === 0" class="px-4 py-2 text-sm opacity-60">保存された配信はまだありません</li>
    <li v-for="stream in streams" :key="stream.streamId">
      <div
        class="flex items-center justify-between gap-2"
        :class="{ 'menu-active': stream.streamId === selectedStreamId }"
        @click="emit('select', stream.streamId)"
      >
        <span class="flex flex-col items-start">
          <span class="font-medium">{{ formatStreamId(stream.streamId) }}</span>
          <span class="text-xs opacity-60">
            {{ stream.userCount }}人 / 更新 {{ formatDateTime(stream.updatedAt) }}
          </span>
        </span>
        <div class="tooltip tooltip-top" data-tip="この配信の記録を削除">
          <button
            class="btn btn-ghost btn-xs btn-square"
            aria-label="この配信の記録を削除"
            @click.stop="confirmRemove(stream.streamId)"
          >
            <X class="w-3 h-3" />
          </button>
        </div>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import type { StreamActivityListItemType } from '@/types/api'
  import { formatDateTime } from '@/console/common/scripts/formatters'
  // 配信ID → 日時の表示は GameLog と同じもの (GameLog 側は変更せず、そのまま使う)
  import { formatStreamId } from '@/console/log/GameLog/scripts/summarizeState'
  import { X } from '@lucide/vue'

  defineProps<{
    streams: StreamActivityListItemType[]
    selectedStreamId: string | null
  }>()

  const emit = defineEmits<{
    select: [streamId: string]
    remove: [streamId: string]
  }>()

  const confirmRemove = (streamId: string) => {
    if (window.confirm(`${formatStreamId(streamId)} の活動の記録を削除します。元に戻せません。よろしいですか?`)) {
      emit('remove', streamId)
    }
  }
</script>
