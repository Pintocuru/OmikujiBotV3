<!-- src/ui/bot/KujibikiPanel/KujibikiPanel.vue -->
<template>
  <KujibikiPanelSelector :settings="settings" :character="character" :messages="activeMessages" />
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted } from 'vue'
  import { KujibikiPanelSchema } from '@/types/ui'
  import KujibikiPanelSelector from './KujibikiPanelSelector.vue'
  import { useFilteredSlotMessages } from '@/ui/common/useFilteredBotMessages'
  import { useBotDisplay, withDisplay } from '@/ui/common/useBotDisplay'

  import { useAppCharacters } from '@/ui/common/useAppCharacters'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { resolveKujibikiCharacter } from './composables/resolveKujibikiCharacter'
  import { useKujibikiGameLogSaver } from './composables/useKujibikiGameLogSaver'

  const appStore = useAppStore()
  const settings = computed(() => KujibikiPanelSchema.parse(appStore.data.ui?.settings?.kujibikiPanel ?? {}))

  // ジェネレーターは appStore のキャラクターで解決する
  const appCharacters = useAppCharacters()
  const character = computed(() => resolveKujibikiCharacter(settings.value.character, appCharacters))

  const { messages } = useFilteredSlotMessages('kujibikiPanel', {
    displaySeconds: settings.value.displaySeconds,
    userIconSize: 12,
  })

  // 表示内容を console の GameLog に記録する
  useKujibikiGameLogSaver(messages)

  // displaySeconds === 0 → 常時表示（常に最新メッセージ1件を直接参照）
  // displaySeconds !== 0 → useBotDisplay 経由でタイムアウト管理（display.visible で Leave アニメーション）
  const isAlwaysOn = computed(() => settings.value.displaySeconds === 0)

  const { displayedComments, start, stop } = useBotDisplay(messages)

  // 常時表示モードでは messages の最新1件、そうでなければ displayedComments を使用
  const activeMessages = computed(() =>
    isAlwaysOn.value ? messages.value.slice(-1).map(withDisplay) : displayedComments.value
  )

  onMounted(() => {
    if (!isAlwaysOn.value) start()
  })

  onUnmounted(() => {
    if (!isAlwaysOn.value) stop()
  })
</script>
