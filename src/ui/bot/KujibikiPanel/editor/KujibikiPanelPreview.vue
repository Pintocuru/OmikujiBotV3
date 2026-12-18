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
  import { ref, computed } from 'vue'
  import { useI18n } from 'vue-i18n'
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

  const props = defineProps<{
    settings: KujibikiPanelType
  }>()

  const { t } = useI18n()
  const { data } = storeToRefs(useOmikujiStore())
  const locale = computed(() => data.value.settings.editor.locale)

  // エディターでは編集中のデータのキャラクターを使う
  const characterLookup = useCharacterLookup()
  const character = computed(() => resolveKujibikiCharacter(props.settings.character, characterLookup))

  // サンプルの結果(文言は i18n の uiSettings.kujibikiPanel.preview.samples.s1〜s6)
  const SAMPLE_COUNT = 6

  // 投稿者は MockUser から作る(言語を切り替えたときだけ作り直す)
  const mockUsers = computed(() =>
    generateDummyUserStats(SAMPLE_COUNT, locale.value).map((stats) => UserNameSchema.parse(stats))
  )

  const currentIndex = ref(0)

  const activeMessages = computed<DisplayedBotMessage[]>(() => {
    const index = currentIndex.value % SAMPLE_COUNT
    const key = `uiSettings.kujibikiPanel.preview.samples.s${index + 1}`
    return [
      {
        id: `mock-${currentIndex.value}`,
        uiKey: 'kujibikiPanel',
        timestamp: Date.now(),
        delaySeconds: 0,
        user: mockUsers.value[index],
        bubble: {
          name: '',
          message: '1',
          isToast: false,
          characterKey: '',
          iconKey: 'default',
          displaySeconds: props.settings.displaySeconds,
        },
        // TODO:subResult なども入れておく
        slots: {
          result: t(`${key}.result`),
          detail: t(`${key}.body`),
          subResult: 'test',
          subDetail: 'あまりにも風が強いのでおでんを買う',
        },
        display: { visible: true },
      },
    ]
  })

  const fortune = () => {
    currentIndex.value++
  }
</script>
