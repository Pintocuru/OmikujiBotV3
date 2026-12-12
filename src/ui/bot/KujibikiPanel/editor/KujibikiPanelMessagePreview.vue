<!-- src/ui/bot/KujibikiPanel/editor/KujibikiPanelMessagePreview.vue -->
<template>
  <HudPreview maxHeightClass="h-[440px]">
    <KujibikiPanelSelector :settings="settings" :character="character" :messages="messages" editorPreview />
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { KujibikiPanelSchema } from '@/types/ui'
  import { UserNameSchema } from '@/types/OmikenComment'
  import type { BotMessageSlotsType } from '@/types/generator'
  import type { DisplayedBotMessage } from '@/ui/common/useBotDisplay'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import KujibikiPanelSelector from '@/ui/bot/KujibikiPanel/KujibikiPanelSelector.vue'
  import { useCharacterLookup } from '@/editor/helpers/CharacterChanger/composables/useCharacterLookup'
  import { generateDummyUserStats } from '@/common/MockUser/MockGenerators'
  import { resolveKujibikiCharacter } from '@/ui/bot/KujibikiPanel/composables/resolveKujibikiCharacter'

  // UI プレビュー共通の props
  const props = defineProps<{
    message?: string
    characterKey?: string
    iconKey?: string
    slots?: BotMessageSlotsType
  }>()

  const { data } = storeToRefs(useOmikujiStore())
  const settings = computed(() => KujibikiPanelSchema.parse(data.value.ui.settings.kujibikiPanel ?? {}))

  // エディターでは編集中のデータのキャラクターを使う
  const characterLookup = useCharacterLookup()
  const character = computed(() => resolveKujibikiCharacter(settings.value.character, characterLookup))

  // 投稿者は MockUser から作る(言語を切り替えたときだけ作り直す)
  const mockUser = computed(() => UserNameSchema.parse(generateDummyUserStats(1, data.value.settings.editor.locale)[0]))

  // step の内容を 1 件の表示メッセージにする(KujibikiPanelPreview のモックと同じ形)
  const messages = computed<DisplayedBotMessage[]>(() => [
    {
      id: 'preview-kujibiki',
      uiKey: 'kujibikiPanel',
      timestamp: Date.now(),
      delaySeconds: 0,
      user: mockUser.value,
      bubble: {
        name: '',
        message: props.message ?? '',
        isToast: false,
        characterKey: props.characterKey || '',
        iconKey: props.iconKey || 'default',
        displaySeconds: settings.value.displaySeconds,
      },
      slots: props.slots ?? {},
      display: { visible: true },
    },
  ])
</script>
