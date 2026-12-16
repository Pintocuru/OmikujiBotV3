<!-- src/editor/assets/mikuji/MikujiBoxEditor.vue -->
<!-- おみくじ一覧の設定UI(ツールバー + ヘッダー + 一覧編集) -->
<template>
  <!-- ツールバー -->
  <div class="flex justify-end gap-2">
    <!-- 抽選テスト -->
    <IconButton
      action="drawTest"
      size="sm"
      tooltip-position="left"
      outline
      tip-key="omikujiItem.list.testTooltip"
      :disabled="omikujiItem.length === 0"
      @click="postTestMikuji(mikujiKey)"
    />

    <IconButton
      action="add"
      size="sm"
      tooltip-position="left"
      variant="secondary"
      tip-key="omikujiItem.list.add"
      @click="add"
    />
  </div>

  <!-- おみくじ一覧 -->
  <div v-if="omikujiItem.length > 0" class="w-full">
    <!-- ヘッダー: 列幅は OmikujiRow と同じ grid-cols にしてある(変更時は両方を揃えること) -->
    <div class="grid grid-cols-[minmax(18rem,1fr)_16rem_8rem] items-center gap-2 px-2 pb-1 text-sm opacity-60">
      <span>{{ t('omikujiItem.list.headerOmikuji') }}</span>
      <span>{{ t('omikujiItem.editor.kind.label') }}</span>
      <span class="inline-flex items-center">
        {{ t('omikujiItem.header.cooldown.label') }}
        <CooldownHelpButton />
      </span>
    </div>

    <VueDraggable v-model="draggableItems" handle=".legend-drag-handle" :animation="200" class="w-full space-y-2">
      <OmikujiRow
        v-for="(item, index) in draggableItems"
        :key="item.id"
        :item="item"
        :percentage="percentages[index] ?? null"
        @update:weight="setWeight(index, $event)"
        @update:item="updateItem(index, $event)"
        @select="selectedId = item.id"
        @duplicate="duplicate(index)"
        @delete="remove(index)"
      />
    </VueDraggable>
  </div>
</template>

<script setup lang="ts">
  import { computed, toRef } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { VueDraggable } from 'vue-draggable-plus'
  import IconButton from '@/editor/parts/IconButton.vue'
  import type { OmikujiItemType } from '@/types/OmikujiData/'
  import { useTestPost } from '@/editor/helpers/useTestPost'
  import { useMikujiBoxItems } from './composables/useMikujiBoxItems'
  import OmikujiRow from './row/OmikujiRow.vue'
  import CooldownHelpButton from '@/editor/parts/CooldownHelpButton.vue'

  const { t } = useI18n()

  const props = defineProps<{
    mikujiKey: string
  }>()

  const { postTestMikuji } = useTestPost()

  const { omikujiItem, percentages, selectedId, replaceAll, updateItem, setWeight, add, duplicate, remove } =
    useMikujiBoxItems(toRef(props, 'mikujiKey'))

  // ドラッグによる並べ替え
  const draggableItems = computed({
    get: () => omikujiItem.value,
    set: (val: OmikujiItemType[]) => replaceAll(val),
  })
</script>
