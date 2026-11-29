<!-- src/editor/apps/JsonMerge/JsonMergePreview.vue -->
<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between gap-2">
      <h3 class="font-bold text-sm">{{ t('jsonMerge.preview.title') }}</h3>
      <span class="tooltip tooltip-left" :data-tip="t('jsonMerge.preview.reload')">
        <button
          type="button"
          class="btn btn-sm btn-square"
          :aria-label="t('jsonMerge.preview.reload')"
          :disabled="state.isRunning.value"
          @click="state.reload()"
        >
          <RefreshCw class="w-4 h-4" :class="{ 'animate-spin': state.isRunning.value }" />
        </button>
      </span>
    </div>

    <p v-if="sources.hasError.value" class="text-sm text-warning">{{ t('jsonMerge.preview.listFailed') }}</p>
    <p v-else-if="state.failure.value" class="text-sm text-error wrap-break-word">{{ state.failure.value }}</p>
    <p v-else-if="!state.preview.value" class="text-sm text-base-content/60">
      {{
        state.isRunning.value || !sources.isLoaded.value ? t('jsonMerge.preview.running') : t('jsonMerge.preview.none')
      }}
    </p>

    <template v-else>
      <!-- マージ元ごと(マージ順) -->
      <ul class="space-y-1 text-sm">
        <li v-for="item in state.preview.value.report.items" :key="item.index" class="bg-base-200 rounded p-2">
          <div class="flex items-center gap-2">
            <span class="badge badge-sm badge-neutral">{{ item.index + 1 }}</span>
            <span class="truncate font-medium">{{ item.sourceFile || t('jsonMerge.settings.unsetSource') }}</span>
          </div>
          <p v-if="item.error" class="text-error text-xs mt-1 wrap-break-word">{{ item.error }}</p>
          <p v-else class="text-xs text-base-content/70 mt-1">
            {{ t('jsonMerge.preview.counts', { events: item.eventCount, assets: item.assetCount }) }}
            <template v-if="hasRemaps(items[item.index])">
              /
              {{
                t('jsonMerge.preview.remapHits', { characters: item.remapHits.characters, icons: item.remapHits.icons })
              }}
            </template>
          </p>
        </li>
        <li class="bg-base-200 rounded p-2 border border-dashed border-base-content/30">
          <div class="flex items-center gap-2">
            <Flag class="w-4 h-4 shrink-0" />
            <span class="font-medium">{{ t('jsonMerge.order.main') }}</span>
          </div>
          <p class="text-xs text-base-content/70 mt-1">
            {{
              t('jsonMerge.preview.counts', {
                events: state.preview.value.report.main.eventCount,
                assets: state.preview.value.report.main.assetCount,
              })
            }}
          </p>
        </li>
      </ul>

      <p class="text-sm font-bold">
        {{
          t('jsonMerge.preview.total', {
            events: state.preview.value.total.eventCount,
            assets: state.preview.value.total.assetCount,
          })
        }}
      </p>

      <!-- events のキー重複 (連結されるので、そのまま残る) -->
      <div v-if="diagnosis.duplicateEventKeys.length > 0" class="alert alert-warning alert-soft text-xs block">
        <p class="font-bold">
          {{ t('jsonMerge.preview.duplicateEvents', { count: diagnosis.duplicateEventKeys.length }) }}
        </p>
        <p>{{ t('jsonMerge.preview.duplicateEventsHint') }}</p>
        <p class="mt-1 wrap-break-word">{{ shortList(diagnosis.duplicateEventKeys) }}</p>
      </div>

      <!-- assets の上書き (仕様どおり。情報として出す) -->
      <div v-if="diagnosis.overwrittenAssets.length > 0" class="alert alert-info alert-soft text-xs block">
        <p class="font-bold">{{ t('jsonMerge.preview.overwritten', { count: diagnosis.overwrittenAssets.length }) }}</p>
        <p>{{ t('jsonMerge.preview.overwrittenHint') }}</p>
        <p class="mt-1 wrap-break-word">{{ shortList(diagnosis.overwrittenAssets) }}</p>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Flag, RefreshCw } from '@lucide/vue'
  import type { JsonMergeItemType } from '@/types/OmikujiData'
  import type { JsonMergeSources } from './useJsonMergeSources'
  import type { JsonMergePreviewState } from './useJsonMergePreview'

  const props = defineProps<{
    state: JsonMergePreviewState
    sources: JsonMergeSources
    items: JsonMergeItemType[]
  }>()

  const { t } = useI18n()

  const LIST_LIMIT = 20

  const diagnosis = computed(
    () => props.state.preview.value?.report.diagnosis ?? { overwrittenAssets: [], duplicateEventKeys: [] }
  )

  // リマップを設定していない項目には、置換件数を出さない
  const hasRemaps = (item: JsonMergeItemType | undefined) =>
    !!item && (Object.keys(item.characterMap).length > 0 || item.iconRemaps.length > 0)

  const shortList = (keys: string[]): string => {
    const shown = keys.slice(0, LIST_LIMIT).join(', ')
    return keys.length > LIST_LIMIT
      ? `${shown} ${t('jsonMerge.preview.more', { count: keys.length - LIST_LIMIT })}`
      : shown
  }
</script>
