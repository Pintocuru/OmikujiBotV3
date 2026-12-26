<!-- src/editor/content/components/summary/ContentSummary.vue -->
<!-- Events / Assets 用の概要。基本設定(名前・説明・タグ。編集はダイアログ)と、使うキャラクター(CharacterSummary)を並べる -->
<template>
  <div class="grid w-full grid-cols-1 gap-2 md:grid-cols-2">
    <!-- タイトル & キー名 -->
    <SettingItem
      layout="vertical"
      icon="DraftingCompass"
      :label="selectedRecord?.name ?? '—'"
      show-edit
      @edit="editOpen = true"
    >
      <section v-if="selectedRecord" class="space-y-2">
        <!-- キー名(placeholders / characters は key で参照するため表示する) -->
        <div
          v-if="selectedCategory === 'placeholders' || selectedCategory === 'characters'"
          class="flex items-center gap-1 text-xs text-base-content/60"
        >
          <Key class="h-3 w-3 shrink-0" />
          <span class="truncate font-mono">{{ selectedRecord.key }}</span>
        </div>

        <div v-if="selectedRecord.description" class="text-sm text-base-content/60">
          {{ selectedRecord.description }}
        </div>

        <!-- タグ -->
        <div v-if="selectedRecord.tags?.length" class="flex gap-1">
          <span v-for="tag in selectedRecord.tags" :key="tag" class="badge badge-sm">
            <Tags class="w-3 h-3 shrink-0 opacity-50" aria-hidden="true" />
            {{ tag }}</span
          >
        </div>
      </section>
    </SettingItem>

    <!-- 編集ダイアログ -->
    <ItemEditDialog v-model:open="editOpen" />
    <CharacterSummary v-if="hasCharacters" />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { Key } from '@lucide/vue'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import ItemEditDialog from './ItemEditDialog.vue'
  import CharacterSummary from './CharacterSummary.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { useSelectedRecord } from '../../composables/useSelectedRecord'
  import { Tags } from '@lucide/vue'

  const { selectedCategory, selectedItemKey } = storeToRefs(useNavigationStore())
  const { selectedRecord } = useSelectedRecord()

  const editOpen = ref(false)

  // 別のアイテムへ移ったとき、開きっぱなしの編集ダイアログを閉じる
  watch(selectedItemKey, () => {
    editOpen.value = false
  })

  // キャラクター自身は、キャラクターを「使う側」ではないので、使用キャラクターを出さない
  const hasCharacters = computed(() => selectedCategory.value !== 'characters')
</script>
