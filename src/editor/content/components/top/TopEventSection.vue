<!-- src/editor/content/components/top/TopEventSection.vue -->
<!-- TOPページ: events の1カテゴリ分。番号=判定の順番。ドラッグハンドルで並び替え可能 -->
<template>
  <section class="space-y-2">
    <div class="flex items-start gap-2">
      <div class="min-w-0 flex-1">
        <TopCategoryHeader
          :icon="categoryContentMap[category].icon"
          :title="t(`categories.${category}.label`)"
          :description="t(`topPage.guide.${category}`)"
          :count="items.length"
          :help-topic="category"
        />
      </div>
      <TopUntaggedBadge :count="untaggedCount" />
    </div>

    <!-- ドロップ後、並び順を reorderEvents で配列に反映(サイドバーのドラッグと同じ) -->
    <VueDraggable
      :model-value="items"
      tag="div"
      class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-1.5"
      :animation="150"
      handle=".top-drag-handle"
      @update:model-value="onDrag"
    >
      <div
        v-for="(event, index) in items"
        :key="event.id"
        class="group relative flex items-center gap-1 rounded-lg border border-base-300 bg-base-100 p-2 text-left hover:bg-primary hover:text-primary-content transition-colors min-w-0 cursor-pointer"
        :class="{ 'opacity-50': event.isEnabled === false || isDimmed(event) }"
        @click="goToItem(category, event.id)"
      >
        <!-- 判定の順番(配列の先頭から順に判定する)。ホバーでつまみに変わり、ドラッグで並び替え -->
        <div
          class="top-drag-handle group/handle flex h-6 min-w-6 shrink-0 cursor-move items-center justify-center rounded bg-neutral text-xs text-neutral-content"
          @click.stop
        >
          <span class="group-hover/handle:hidden">{{ index + 1 }}</span>
          <GripVertical class="hidden h-4 w-4 group-hover/handle:block" />
        </div>

        <!-- イベント名と説明 -->
        <div class="min-w-0 flex-1">
          <div class="flex min-w-0 items-center gap-1">
            <span class="text-base font-bold truncate">{{ event.name || event.id }}</span>
            <span v-if="event.isEnabled === false" class="badge badge-xs badge-neutral shrink-0">OFF</span>
          </div>
          <div class="text-xs text-base-content/60 group-hover:text-primary-content truncate">
            {{ event.description }}
          </div>
          <TopTagChips :tags="event.tags" />
        </div>
        <ItemMenu
          @edit="emit('edit', category, event.id)"
          @duplicate="duplicateEventItem(category, event.id)"
          @remove="removeEventItem(category, event.id, event.name)"
        />
      </div>
    </VueDraggable>
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { VueDraggable } from 'vue-draggable-plus'
  import { GripVertical } from '@lucide/vue'
  import type { CategoryType, EventCategoryType } from '@/types/OmikujiData'
  import type { BaseRecordType } from '@/types/core'
  import { categoryContentMap } from '@/editor/maps/category/CategoryContentMap'
  import { useGetEventData } from '@/editor/stores/useGetEventData'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useItemActions } from '@/editor/helpers/useItemActions'
  import ItemMenu from './ItemMenu.vue'
  import TopCategoryHeader from '@/editor/parts/TopCategoryHeader.vue'
  import { useTagFilter } from '@/editor/sidebar/composables/useTagFilter'
  import TopTagChips from './TopTagChips.vue'
  import TopUntaggedBadge from './TopUntaggedBadge.vue'

  const props = defineProps<{
    category: EventCategoryType
  }>()

  const emit = defineEmits<{
    edit: [category: CategoryType, key: string]
  }>()

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { getEvents } = useGetEventData()
  const { goToItem, duplicateEventItem, removeEventItem } = useItemActions()
  const { isDimmed } = useTagFilter()

  // events は「配列の並び」が正(サイドバーと同じ)
  const items = computed<BaseRecordType[]>(() => [...getEvents(props.category)])

  const untaggedCount = computed(() => items.value.filter((item) => item.tags.length === 0).length)

  // ドラッグ後の並び順を配列に反映
  const onDrag = (ordered: BaseRecordType[]) => {
    omikujiStore.reorderEvents(
      props.category,
      ordered.map((event) => event.id)
    )
  }
</script>
