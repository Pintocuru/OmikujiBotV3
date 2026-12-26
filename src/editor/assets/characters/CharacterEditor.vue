<!-- src/editor/assets/characters/CharacterEditor.vue -->
<template>
  <!-- 選択されたキャラクターの編集フォーム -->
  <template v-if="selectedItemKey && selectedItem">
    <!-- 表示設定: フキダシの色(メイン)と、BOTコメント表現(サブ) -->
    <SubSection
      icon="Palette"
      title-key="categorySections.characterStyle.label"
      description-key="categorySections.characterStyle.description"
    >
      <!-- 表示するキャラクター名 -->
      <SettingItem icon="UserRound" labelKey="characterService.cards.displayName">
        <input
          id="character-display-name"
          class="input input-sm w-full"
          :value="selectedItem.displayName"
          :placeholder="selectedItem.name"
          @input="update('displayName', ($event.target as HTMLInputElement).value)"
        />
      </SettingItem>

      <div class="grid grid-cols-1 sm:grid-cols-2 items-start gap-2">
        <!-- キャラクターカラー -->
        <CharacterColorCard
          :botName="selectedItem.displayName || selectedItem.name"
          :modelValue="selectedItem.color"
          @update:modelValue="update('color', $event)"
        />

        <!-- わんコメへの投稿方法 -->
        <CommentVoiceCard
          :modelValue="selectedItem.displayOption"
          :backgroundColor="selectedItem.color.background"
          @update:modelValue="update('displayOption', $event)"
        />
      </div>
    </SubSection>

    <!-- ジェネレーター用画像設定 -->
    <SubSection icon="Image" title-key="categorySections.imageSettings.label">
      <CharacterImageSettings :modelValue="selectedItem.image" :selectedItemKey="selectedItemKey" />
    </SubSection>
  </template>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { CharacterType } from '@/types/OmikujiData'
  import { storeToRefs } from 'pinia'
  import CharacterImageSettings from './components/image/CharacterImageSettings.vue'
  import CharacterColorCard from './components/color/CharacterColorCard.vue'
  import CommentVoiceCard from './components/service/CommentVoiceCard.vue'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useGetAssetData } from '@/editor/stores/useGetAssetData'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SubSection from '@/editor/parts/SubSection.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'

  const navigationStore = useNavigationStore()
  const { selectedItemKey } = storeToRefs(navigationStore)

  // Pinia store
  const { getAsset } = useGetAssetData()
  const { updateAssetProperty } = useOmikujiStore()

  // 選択されたキャラクターを取得
  const selectedItem = computed(() => (selectedItemKey.value ? getAsset('characters', selectedItemKey.value) : null))

  const update = <K extends 'displayName' | 'color' | 'displayOption'>(property: K, value: CharacterType[K]) => {
    if (selectedItemKey.value) updateAssetProperty('characters', selectedItemKey.value, property, value)
  }
</script>
