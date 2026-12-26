<!-- src/editor/content/components/top/TopCharacterSection.vue -->
<!-- TOPページ: キャラクター一覧(画像つき。ドラッグハンドルで並び替え可能) -->
<template>
  <section v-if="characterCards.length > 0" class="card bg-base-200 p-4 space-y-1.5">
    <div class="flex items-start gap-2">
      <div class="min-w-0 flex-1">
        <TopCategoryHeader
          :icon="categoryContentMap.characters.icon"
          :title="t('categories.characters.label')"
          :description="t('topPage.guide.characters')"
          :count="characterCards.length"
          help-topic="characters"
        />
      </div>
      <TopUntaggedBadge :count="untaggedCount" @select="selectUntagged" />
      <TopSelectButton category="characters" />
    </div>

    <!-- ドロップ後、並び順を reorderAssets で order に反映(サイドバーのドラッグと同じ) -->
    <VueDraggable
      :model-value="characterCards"
      tag="div"
      class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1.5"
      :animation="150"
      handle=".top-drag-handle"
      :disabled="selecting"
      @update:model-value="onDrag"
    >
      <div
        v-for="{ character, layers } in characterCards"
        :key="character.key"
        class="group relative flex items-center gap-2 rounded-lg border border-base-300 bg-base-100 p-2 text-left hover:bg-primary hover:text-primary-content transition-colors min-w-0 cursor-pointer"
        :class="{ 'opacity-40': isDimmed(character), 'ring-2 ring-primary': selecting && isSelected(character.key) }"
        @click="selecting ? toggle(character.key) : goToItem('characters', character.key)"
      >
        <!-- 並び替えハンドル -->
        <input
          v-if="selecting"
          type="checkbox"
          class="checkbox checkbox-sm shrink-0 bg-base-100 text-base-content"
          :checked="isSelected(character.key)"
          :aria-label="character.name || character.key"
          @click.stop
          @change="toggle(character.key)"
        />
        <div v-else class="top-drag-handle shrink-0 cursor-move opacity-40 group-hover:opacity-80" @click.stop>
          <GripVertical class="w-4 h-4" />
        </div>
        <div class="w-10 h-10 shrink-0 rounded-md overflow-hidden bg-base-300">
          <LayerImage v-if="layers.length > 0" :layers="layers" size="100%" />
        </div>
        <div class="min-w-0 flex-1">
          <div class="flex min-w-0 items-center gap-1.5 text-base font-bold">
            <span class="min-w-0 truncate">{{ character.name || character.key }}</span>
            <!-- 表示名は名前と違うときだけ、アイコンつきで添える(意味はツールチップで補う) -->
            <span
              v-if="character.displayName && character.displayName !== character.name"
              class="flex min-w-0 items-center gap-0.5 text-sm font-normal opacity-70"
              :title="t('characterService.cards.displayName')"
            >
              <UserRound class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span class="truncate">{{ character.displayName }}</span>
            </span>
          </div>
          <div class="text-xs text-base-content/60 group-hover:text-primary-content truncate">
            {{ character.description }}
          </div>
          <TopTagChips :tags="character.tags" />
        </div>
        <ItemMenu
          v-if="!selecting"
          @edit="emit('edit', 'characters', character.key)"
          @duplicate="duplicateCharacter(character.key)"
          @remove="removeCharacter(character.key, character.displayName || character.name)"
        />
      </div>
    </VueDraggable>

    <TopSelectionBar
      v-if="selecting"
      category="characters"
      :items="characterCards.map(({ character }) => ({ id: character.key, tags: character.tags }))"
    />
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { VueDraggable } from 'vue-draggable-plus'
  import { GripVertical, UserRound } from '@lucide/vue'
  import type { CategoryType, CharacterType } from '@/types/OmikujiData'
  import { categoryContentMap } from '@/editor/maps/category/CategoryContentMap'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import { sortByOrder } from '@/editor/helpers/sortByOrder'
  import { useGetAssetData } from '@/editor/stores/useGetAssetData'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useItemActions } from '@/editor/helpers/useItemActions'
  import ItemMenu from './ItemMenu.vue'
  import TopCategoryHeader from '@/editor/parts/TopCategoryHeader.vue'
  import { useTagFilter } from '@/editor/sidebar/composables/useTagFilter'
  import TopTagChips from './TopTagChips.vue'
  import TopUntaggedBadge from './TopUntaggedBadge.vue'
  import TopSelectButton from './TopSelectButton.vue'
  import TopSelectionBar from './TopSelectionBar.vue'
  import { useTopSelection } from './useTopSelection'

  const emit = defineEmits<{
    edit: [category: CategoryType, key: string]
  }>()

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { getAssets } = useGetAssetData()
  const { goToItem, duplicateCharacter, removeCharacter } = useItemActions()
  const { isDimmed } = useTagFilter()

  // キャラクター画像: image の先頭エントリのレイヤーを使う
  const characterImage = (character: CharacterType): string[] => {
    const first = Object.values(character.image ?? {})[0]
    return first?.src ?? []
  }

  // characters は order 昇順(画像のレイヤーは、1 件ずつ 1 度だけ求める)
  const characterCards = computed(() =>
    sortByOrder(Object.values(getAssets('characters'))).map((character) => ({
      character,
      layers: characterImage(character),
    }))
  )

  const untaggedCount = computed(
    () => characterCards.value.filter(({ character }) => character.tags.length === 0).length
  )

  const { isSelecting, isSelected, toggle, start } = useTopSelection()
  const selecting = computed(() => isSelecting('characters'))
  const selectUntagged = () =>
    start(
      'characters',
      characterCards.value.filter(({ character }) => character.tags.length === 0).map(({ character }) => character.key),
      true
    )

  // ドラッグ後の並び順を order に反映
  const onDrag = (ordered: typeof characterCards.value) => {
    omikujiStore.reorderAssets(
      'characters',
      ordered.map(({ character }) => character.key)
    )
  }
</script>
