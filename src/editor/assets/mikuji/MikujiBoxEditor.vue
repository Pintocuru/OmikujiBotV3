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

  <!-- おみくじが1つもないとき -->
  <NoParamsCard v-if="omikujiItem.length === 0" :message="t('omikujiItem.list.empty')">
    <button type="button" class="btn btn-secondary btn-sm" @click="add">
      {{ t('omikujiItem.list.add') }}
    </button>
  </NoParamsCard>

  <!-- おみくじ一覧 -->
  <div v-else class="overflow-x-hidden">
    <table class="table table-sm w-full min-w-xl table-fixed">
      <colgroup>
        <col />
        <col class="w-64" />
        <col class="w-32" />
      </colgroup>
      <thead>
        <tr class="text-sm opacity-60">
          <th>
            <span class="inline-flex items-center">
              {{ t('omikujiItem.list.headerOmikuji') }}
              <OmikujiLotteryHelpButton />
            </span>
          </th>
          <th>{{ t('omikujiItem.editor.kind.label') }}</th>
          <th>
            <span class="inline-flex items-center">
              {{ t('omikujiItem.header.cooldown.label') }}
              <CooldownHelpButton />
            </span>
          </th>
        </tr>
      </thead>

      <VueDraggable
        v-model="draggableItems"
        tag="tbody"
        handle=".legend-drag-handle"
        :animation="200"
        class="[&>tr]:border-b [&>tr:last-child]:border-b-0"
      >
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
    </table>
  </div>
</template>

<script setup lang="ts">
  import { computed, toRef } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { VueDraggable } from 'vue-draggable-plus'
  import IconButton from '@/editor/parts/IconButton.vue'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import CooldownHelpButton from '@/editor/parts/CooldownHelpButton.vue'
  import OmikujiLotteryHelpButton from '@/editor/parts/OmikujiLotteryHelpButton.vue'
  import type { OmikujiItemType } from '@/types/OmikujiData/'
  import { useTestPost } from '@/editor/helpers/useTestPost'
  import { useMikujiBoxItems } from './composables/useMikujiBoxItems'
  import OmikujiRow from './components/row/OmikujiRow.vue'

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
