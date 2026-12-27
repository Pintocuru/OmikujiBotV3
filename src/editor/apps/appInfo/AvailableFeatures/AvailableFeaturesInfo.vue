<!-- src/editor/apps/appInfo/AvailableFeatures/AvailableFeaturesInfo.vue -->
<template>
  <div class="space-y-4">
    <div v-for="section in sections" :key="section.id" class="card shadow-lg">
      <SubSectionHeader
        :icon="section.icon"
        :titleKey="`appInfoEditor.features.${section.id}.title`"
        :descriptionKey="`appInfoEditor.features.${section.id}.description`"
      />

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <FeatureCard
          v-for="item in section.items"
          :key="item.key"
          :title="item.title"
          :icon="item.icon"
          :description="item.description"
          :badges="item.badges"
          :is-enabled="true"
        />
      </div>

      <div v-if="section.items.length === 0" class="text-center py-4 text-base-content/60">
        {{ t('common.states.noItems') }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { GameScriptKey, UiKind } from '@/types/OmikujiData'
  import FeatureCard from './FeatureCard.vue'
  import SubSectionHeader from '@/editor/parts/SubSectionHeader.vue'
  import { getGameScriptLoader } from '@/games/gameScriptRegistry'
  import { uiKindIcons } from '@/maps/OmikujiData'
  import { gameIcons } from '@/maps/games'
  import { getRegisteredLayoutKeys, getUiLoader } from '@/ui/uiRegistry'
  import { getLayoutUis } from '@/ui/uiLayoutMap'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

  type FeatureItem = { key: string; title: string; icon: LucideIconName; description: string; badges?: string[] }
  type FeatureSection = { id: 'ui' | 'layout' | 'gameScript'; icon: LucideIconName; items: FeatureItem[] }

  const { t } = useI18n()

  // 現在のエントリーポイントで登録済みのものだけを表示する
  const uiItems = computed<FeatureItem[]>(() =>
    (Object.keys(uiKindIcons) as UiKind[])
      .filter((kind) => getUiLoader(kind))
      .map((kind) => ({
        key: kind,
        title: t(`mapText.uiKind.${kind}.label`),
        icon: uiKindIcons[kind] ?? 'Package',
        description: t(`mapText.uiKind.${kind}.description`),
      }))
  )

  const layoutItems = computed<FeatureItem[]>(() =>
    getRegisteredLayoutKeys().map((key) => ({
      key,
      title: t(`mapText.uiLayout.${key}.label`),
      icon: 'LayoutGrid',
      description: t(`mapText.uiLayout.${key}.description`),
      badges: (getLayoutUis(key) ?? []).map((kind) => t(`mapText.uiKind.${kind}.label`)),
    }))
  )

  const gameScriptItems = computed<FeatureItem[]>(() =>
    (Object.keys(gameIcons) as GameScriptKey[])
      .filter((key) => getGameScriptLoader(key))
      .map((key) => ({
        key,
        title: t(`mapText.gameMeta.${key}.label`),
        icon: gameIcons[key] ?? 'Package',
        description: t(`mapText.gameMeta.${key}.description`),
      }))
  )

  const sections = computed<FeatureSection[]>(() => [
    { id: 'layout', icon: 'LayoutGrid', items: layoutItems.value },
    { id: 'ui', icon: 'Box', items: uiItems.value },
    { id: 'gameScript', icon: 'Gamepad2', items: gameScriptItems.value },
  ])
</script>
