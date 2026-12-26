<!-- src/editor/content/components/top/TopSelectionBar.vue -->
<!-- 選択モードの操作バー。セクションの下端に貼り付く。チップの数字は実際に変わる件数 -->
<template>
  <div class="sticky bottom-2 z-20 space-y-2 rounded-lg border border-primary bg-base-100 p-3 shadow-lg">
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-sm font-bold">{{ t('topPage.bulkTag.selected', { count: targets.length }) }}</span>
      <button type="button" class="btn btn-xs" @click="select(items.map((item) => item.id))">
        {{ t('topPage.bulkTag.selectAll') }}
      </button>
      <button type="button" class="btn btn-xs" :disabled="targets.length === 0" @click="select([])">
        {{ t('topPage.bulkTag.clearAll') }}
      </button>
      <button type="button" class="btn btn-xs" :disabled="untaggedIds.length === 0" @click="select(untaggedIds)">
        {{ t('topPage.bulkTag.selectUntagged') }}
      </button>
      <button type="button" class="btn btn-xs btn-ghost ml-auto" @click="exit">{{ t('topPage.bulkTag.exit') }}</button>
    </div>

    <template v-if="targets.length > 0">
      <div class="flex flex-wrap items-center gap-1">
        <span class="text-xs font-bold">{{ t('topPage.bulkTag.add') }}</span>
        <input
          v-model="newTag"
          type="text"
          class="input input-xs w-40"
          :placeholder="t('baseSettings.tags.placeholder')"
          :aria-label="t('topPage.bulkTag.add')"
          @keydown.enter="onEnter"
        />
        <button type="button" class="btn btn-xs btn-secondary" :disabled="!newTag.trim()" @click="addTag(newTag)">
          {{ t('common.actions.add') }}
        </button>
        <div class="flex max-h-16 flex-wrap gap-1 overflow-y-auto">
          <button
            v-for="{ tag, count } in addable"
            :key="tag"
            type="button"
            class="badge badge-sm badge-outline cursor-pointer hover:bg-accent hover:text-accent-content"
            :title="t('topPage.bulkTag.addTip', { count })"
            @click="addTag(tag)"
          >
            + {{ tag }} ({{ count }})
          </button>
        </div>
      </div>

      <div v-if="removable.length > 0" class="flex flex-wrap items-center gap-1">
        <span class="text-xs font-bold">{{ t('topPage.bulkTag.remove') }}</span>
        <div class="flex max-h-16 flex-wrap gap-1 overflow-y-auto">
          <button
            v-for="{ tag, count } in removable"
            :key="tag"
            type="button"
            class="badge badge-sm badge-outline cursor-pointer hover:bg-error hover:text-error-content"
            :title="t('topPage.bulkTag.removeTip', { count })"
            @click="apply({ remove: [tag] })"
          >
            − {{ tag }} ({{ count }})
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { TagChange, TagTargetCategory } from '@/editor/stores/composables/useBulkTags'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useTagSuggestions } from '@/editor/stores/useTagSuggestions'
  import { useTopSelection } from './useTopSelection'

  const props = defineProps<{
    category: TagTargetCategory
    /** このセクションの全項目。id は events なら id、assets なら key */
    items: { id: string; tags: string[] }[]
  }>()

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { allTags } = useTagSuggestions()
  const { fromUntagged, isSelected, select, exit } = useTopSelection()

  // 削除や Undo で消えた項目は、選択されていても数えない
  const targets = computed(() => props.items.filter((item) => isSelected(item.id)))
  const untaggedIds = computed(() => props.items.filter((item) => item.tags.length === 0).map((item) => item.id))

  const newTag = ref('')

  // 追加候補: 入力文字を含み、選択中のどれかにまだ付いていないタグ
  const addable = computed(() => {
    const query = newTag.value.trim().toLowerCase()
    return allTags.value
      .filter((tag) => !query || tag.toLowerCase().includes(query))
      .map((tag) => ({ tag, count: targets.value.filter((item) => !item.tags.includes(tag)).length }))
      .filter(({ count }) => count > 0)
      .slice(0, 30)
  })

  // 削除候補: 選択中のどれかに付いているタグ
  const removable = computed(() =>
    [...new Set(targets.value.flatMap((item) => item.tags))].map((tag) => ({
      tag,
      count: targets.value.filter((item) => item.tags.includes(tag)).length,
    }))
  )

  const apply = (change: TagChange) =>
    omikujiStore.bulkEditTags(
      props.category,
      targets.value.map((item) => item.id),
      change
    )

  const addTag = (raw: string) => {
    const tag = raw.trim()
    if (!tag) return
    apply({ add: [tag] })
    newTag.value = ''
    // タグなし入口では、付け終わった項目を選択から外す(次のタグが重ねて付かないように)
    if (fromUntagged.value) select([])
  }

  // 日本語IMEの変換確定の Enter では追加しない
  const onEnter = (e: KeyboardEvent) => {
    if (!e.isComposing) addTag(newTag.value)
  }
</script>
