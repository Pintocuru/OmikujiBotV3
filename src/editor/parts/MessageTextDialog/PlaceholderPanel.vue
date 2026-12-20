<!-- src/editor/parts/MessageTextDialog/PlaceholderPanel.vue -->
<template>
  <div class="w-full h-full min-h-0 flex flex-col bg-base-100">
    <!-- ヘッダー -->
    <div class="px-2 py-1 bg-base-200 border-b border-base-300 shrink-0 flex items-center justify-between">
      <!-- タイトル -->
      <span class="text-xs font-semibold text-base-content">{{ t('scenarioStep.placeholderPanel.title') }}</span>

      <!-- 簡易追加ボタンー -->
      <div class="flex gap-1 tooltip tooltip-bottom" :data-tip="t('scenarioStep.placeholderPanel.inlineTip')">
        <button class="btn btn-xs btn-neutral gap-2" @click="emit('openInlinePh')">
          <Braces class="w-4 h-4" />
          {{ t('scenarioStep.placeholderPanel.inline') }}
        </button>
      </div>
    </div>

    <!-- スクロールエリア -->
    <div class="flex-1 overflow-y-auto">
      <!-- デフォルトプレースホルダー -->
      <div class="divider my-1 px-2 text-xs">{{ t('scenarioStep.placeholderPanel.defaults') }}</div>
      <div class="px-2 pt-2 pb-1">
        <div class="flex flex-wrap gap-1">
          <button
            v-for="ph in defaultPlaceholderList"
            :key="ph.key"
            class="badge badge-ghost badge-sm font-mono cursor-pointer hover:badge-accent transition-colors"
            :class="{ 'badge-accent': usedKeys.has(ph.key) }"
            :title="t('scenarioStep.placeholderPanel.exampleTip', { label: ph.label, short: ph.short })"
            @click="emit('insert', ph.key)"
          >
            {{ ph.key }}
          </button>
        </div>
      </div>

      <!-- ユーザー定義プレースホルダー -->
      <div class="divider my-1 px-2 text-xs">{{ t('scenarioStep.placeholderPanel.userDefined') }}</div>
      <div v-if="sortedUserPlaceholders.length === 0" class="p-4 text-center text-xs text-base-content/60">
        {{ t('scenarioStep.placeholderPanel.none') }}
      </div>

      <div
        v-for="ph in sortedUserPlaceholders"
        :key="ph.key"
        class="border-b border-base-200 last:border-0"
        :class="{ 'bg-primary/5': usedKeys.has(ph.key) }"
      >
        <!-- ヘッダー行 -->
        <div
          role="button"
          tabindex="0"
          :aria-expanded="expandedKeys.has(ph.key)"
          class="flex items-center gap-1 px-2 py-1.5 cursor-pointer hover:bg-base-200 group"
          @click="togglePlaceholder(ph.key)"
          @keydown.enter.self.prevent="togglePlaceholder(ph.key)"
          @keydown.space.self.prevent="togglePlaceholder(ph.key)"
        >
          <ChevronRight
            :size="12"
            class="text-base-content/60 transition-transform shrink-0"
            :class="{ 'rotate-90': expandedKeys.has(ph.key) }"
          />
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-1">
              <span class="text-xs font-mono font-semibold truncate">{{ ph.key }}</span>
              <span v-if="usedKeys.has(ph.key)" class="badge badge-primary badge-xs shrink-0">{{
                t('scenarioStep.placeholderPanel.inUse')
              }}</span>
            </div>
            <p class="text-xs text-base-content/60 truncate">{{ ph.name }}</p>
          </div>
          <div
            class="tooltip tooltip-left opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shrink-0"
            :data-tip="t('scenarioStep.placeholderPanel.insertTip')"
          >
            <button
              class="btn btn-sm btn-ghost btn-square"
              :aria-label="t('scenarioStep.placeholderPanel.insertTip')"
              @click.stop="emit('insert', ph.key)"
            >
              <CornerDownLeft class="w-4 h-4" />
            </button>
          </div>
        </div>

        <!-- 展開: 値一覧 -->
        <div v-if="expandedKeys.has(ph.key)" class="bg-base-200/60 px-2 pb-2">
          <button class="btn btn-sm btn-secondary w-full gap-2 mt-1 mb-2" @click="emit('insert', ph.key)">
            <CornerDownLeft class="w-4 h-4" />
            {{ t('scenarioStep.placeholderPanel.insertKey', { ph: `<<${ph.key}>>` }) }}
          </button>

          <div class="space-y-1">
            <div
              v-for="(val, idx) in handleNormalizedValues(ph.values)"
              :key="idx"
              class="flex items-center gap-1 group"
            >
              <span class="badge badge-xs badge-ghost font-mono shrink-0">{{ val.weight }}</span>
              <input
                type="text"
                class="input input-xs flex-1 font-mono text-xs"
                :value="val.content"
                @change="updatePlaceholderValue(ph.key, idx, $event)"
              />
              <IconButton
                action="delete"
                size="sm"
                circle
                class="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 shrink-0"
                @click="removePlaceholderValue(ph.key, idx)"
              />
            </div>
          </div>

          <IconButton action="addValue" size="sm" block class="w-full mt-1" @click="addPlaceholderValue(ph.key)" />
        </div>
      </div>

      <!-- 新規プレースホルダー追加フォーム -->
      <div v-if="showAddPlaceholder" class="px-3 py-2 border-b border-base-300 bg-warning/10 shrink-0">
        <p class="text-xs font-semibold text-warning mb-1">{{ t('scenarioStep.placeholderPanel.newTitle') }}</p>
        <div class="flex gap-1">
          <input
            v-model="newPlaceholderKey"
            type="text"
            class="input input-xs flex-1 font-mono"
            :placeholder="t('scenarioStep.placeholderPanel.keyPlaceholder')"
            @keydown.enter="createNewPlaceholder"
          />
          <button class="btn btn-xs btn-secondary" :disabled="!canCreatePlaceholder" @click="createNewPlaceholder">
            {{ t('scenarioStep.placeholderPanel.create') }}
          </button>
        </div>
      </div>

      <!-- プレースホルダーを追加 -->
      <IconButton action="add" variant="secondary" @click="showAddPlaceholder = !showAddPlaceholder" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ChevronRight, CornerDownLeft, Braces } from '@lucide/vue'
  import { usePlaceholderEditor } from './composables/usePlaceholderEditor'
  import { toRef } from 'vue'
  import { handleNormalizedValues } from '@/types/OmikujiData'
  import IconButton from '@/editor/parts/IconButton.vue'

  const { t } = useI18n()

  const props = defineProps<{
    draftText: string
  }>()

  const emit = defineEmits<{
    insert: [key: string]
    openInlinePh: []
  }>()

  const {
    showAddPlaceholder,
    newPlaceholderKey,
    expandedKeys,
    defaultPlaceholderList,
    sortedUserPlaceholders,
    usedKeys,
    canCreatePlaceholder,
    togglePlaceholder,
    updatePlaceholderValue,
    removePlaceholderValue,
    addPlaceholderValue,
    createNewPlaceholder,
  } = usePlaceholderEditor(toRef(props, 'draftText'))
</script>
