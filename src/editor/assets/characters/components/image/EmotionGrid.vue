<!-- src/editor/assets/characters/components/image/EmotionGrid.vue -->
<template>
  <VueDraggable
    v-if="!readonly"
    v-model="draggableItems"
    :animation="150"
    handle=".drag-handle"
    class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
    @end="handleDragEnd"
  >
    <div
      v-for="item in draggableItems"
      :key="item.key"
      class="relative cursor-pointer rounded-lg border-2 transition-all hover:shadow-lg hover:border-primary group"
      :class="selectedKey === item.key ? 'border-primary bg-primary/10' : 'border-base-200'"
      @click="emit('select', item.key)"
    >
      <EmotionCard :item="item" show-drag-handle />

      <!-- 複製・削除メニュー(常時表示)。カード全体が選択クリックなので .stop。default は削除不可(複製は可能) -->
      <div class="absolute top-1 right-1 z-10" @click.stop>
        <MenuDropdown
          :disable-delete="item.key === 'default'"
          @duplicate="emit('duplicate', item.key)"
          @delete="emit('remove', item.key)"
        />
      </div>
    </div>
  </VueDraggable>

  <!-- readonly モード（IconSelectorModal 向け）: ドラッグ不可 -->
  <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
    <div
      v-for="item in draggableItems"
      :key="item.key"
      class="cursor-pointer rounded-lg border-2 transition-all hover:shadow-lg hover:border-primary group"
      :class="selectedKey === item.key ? 'border-primary bg-primary/10' : 'border-base-200'"
      @click="emit('select', item.key)"
    >
      <EmotionCard :item="item" />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { VueDraggable } from 'vue-draggable-plus'
  import MenuDropdown from '@/editor/parts/MenuDropdown.vue'
  import EmotionCard from './EmotionCard.vue'
  import type { CharacterImageSetType } from '@/types/OmikujiData'

  // ── 内部用型 ──────────────────────────────────────────────────────────────
  type EmotionEntry = {
    key: string
    value: CharacterImageSetType[string]
  }

  // ── Props / Emits ─────────────────────────────────────────────────────────
  const props = withDefaults(
    defineProps<{
      images: CharacterImageSetType
      selectedKey?: string
      readonly?: boolean
    }>(),
    { readonly: false }
  )

  const emit = defineEmits<{
    select: [key: string]
    reorder: [newImages: CharacterImageSetType]
    duplicate: [key: string]
    remove: [key: string]
  }>()

  // ── images オブジェクト → 配列へ変換
  // キーは加工せずそのまま使う(select / reorder の emit や selectedKey の比較が実キーと一致するため)。
  // 注意: JS のオブジェクトは「数字だけのキー」を常に昇順で先頭に並べるため、
  //       数字キーの感情は並び替えを保存できない(ドラッグしても元の位置に戻る)。
  const toEntries = (images: CharacterImageSetType) => Object.entries(images).map(([key, value]) => ({ key, value }))

  const draggableItems = ref<EmotionEntry[]>(toEntries(props.images))

  // 外部から images が変わったとき（追加・削除など）は配列を再同期する
  // ただしドラッグ中の不要な上書きを防ぐため、キー構成が変わった時だけ更新
  watch(
    () => props.images,
    (newImages) => {
      const newKeys = Object.keys(newImages).join(',')
      const currentKeys = draggableItems.value.map((e) => e.key).join(',')

      if (newKeys !== currentKeys) {
        // キー構成が変わった（追加・削除・並び替え）→ 全再構築
        draggableItems.value = toEntries(newImages)
      } else {
        // キーは同じ → 値だけ差し替え（label/src/animation の編集）
        draggableItems.value.forEach((entry) => {
          entry.value = newImages[entry.key]
        })
      }
    },
    { deep: false }
  )

  // ── ドラッグ完了 → 配列をオブジェクトに戻して emit ───────────────────────
  const handleDragEnd = () => {
    const reordered = Object.fromEntries(
      draggableItems.value.map(({ key, value }) => [key, value])
    ) as CharacterImageSetType
    emit('reorder', reordered)
  }
</script>
