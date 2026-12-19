<!-- src/ui/bot/KujibikiPanel/editor/KujibikiPanelPreview.vue -->
<template>
  <HudPreview maxHeightClass="h-[380px]">
    <KujibikiPanelSelector :settings="settings" :character="character" :messages="activeMessages" editorPreview />

    <template #hud>
      <IconButton action="drawTest" tooltip-position="left" @click="fortune" />
    </template>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { KujibikiPanelType } from '@/types/ui'
  import { UserNameSchema } from '@/types/OmikenComment'
  import type { DisplayedBotMessage } from '@/ui/common/useBotDisplay'
  import KujibikiPanelSelector from '@/ui/bot/KujibikiPanel/KujibikiPanelSelector.vue'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import IconButton from '@/editor/parts/IconButton.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
  import { generateDummyUserStats } from '@/common/MockUser/MockGenerators'
  import { resolveKujibikiCharacter } from '@/ui/bot/KujibikiPanel/composables/resolveKujibikiCharacter'
  // Bot投稿文のダミーと「押すたびに切り替わる」仕組みは MockBot 共通部品を使う
  import { pickPreviewMessage, usePreviewBotMessages, type PreviewPreset } from '@/common/MockBot'

  const props = defineProps<{
    settings: KujibikiPanelType
  }>()

  const { data } = storeToRefs(useOmikujiStore())
  const locale = computed(() => data.value.settings.editor.locale)

  // エディターでは編集中のデータのキャラクターを使う
  const characterLookup = useCharacterLookup()
  const character = computed(() => resolveKujibikiCharacter(props.settings.character, characterLookup))

  // 投稿者は MockUser から作る(言語を切り替えたときだけ作り直す)
  const SAMPLE_COUNT = 8
  const mockUsers = computed(() =>
    generateDummyUserStats(SAMPLE_COUNT, locale.value).map((stats) => UserNameSchema.parse(stats))
  )

  const selectPreset = () => pickPreviewMessage('omikuji', locale.value)

  const build = (preset: PreviewPreset, seq: number): DisplayedBotMessage[] => [
    {
      id: `preview-${seq}`, // composable が毎回新規発番に差し替える
      uiKey: 'kujibikiPanel',
      timestamp: Date.now(),
      delaySeconds: 0,
      user: mockUsers.value[seq % SAMPLE_COUNT],
      bubble: {
        name: '',
        message: '1',
        isToast: false,
        characterKey: '',
        iconKey: 'default',
        displaySeconds: props.settings.displaySeconds,
      },
      // おみくじ結果の文言は MockBot のプリセット(subResult / subDetail 付き)
      slots: preset.slots ?? {},
      display: { visible: true },
    },
  ]

  const { current: activeMessages, next } = usePreviewBotMessages(build, {
    selectPreset,
    seed: () => build(selectPreset(), 0),
  })

  const fortune = () => {
    next()
  }
</script>
