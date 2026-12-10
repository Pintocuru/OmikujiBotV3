<!-- src/ui/bot/KujibikiPanel/editor/KujibikiPanelPreview.vue -->
<template>
  <HudPreview maxHeightClass="h-[440px]">
    <KujibikiPanelSelector :settings="settings" :character="character" :messages="activeMessages" editorPreview />

    <template #hud>
      <button class="btn btn-xs btn-ghost" @click="fortune">🎲</button>
    </template>
  </HudPreview>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { KujibikiPanelType } from '@/types/ui'
  import type { DisplayedBotMessage } from '@/ui/common/useBotDisplay'
  import KujibikiPanelSelector from '@/ui/bot/KujibikiPanel/KujibikiPanelSelector.vue'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import { useCharacterLookup } from '@/editor/helpers/CharacterChanger/composables/useCharacterLookup'
  import { resolveKujibikiCharacter } from '@/ui/bot/KujibikiPanel/composables/resolveKujibikiCharacter'

  const props = defineProps<{
    settings: KujibikiPanelType
  }>()

  // エディターでは編集中のデータのキャラクターを使う
  const characterLookup = useCharacterLookup()
  const character = computed(() => resolveKujibikiCharacter(props.settings.character, characterLookup))

  const mockData = [
    { slot0: '大吉', slot1: '運気は上昇の一途。思い切った行動が吉と出るでしょう。', name: 'さくらさん', message: '1' },
    { slot0: '中吉', slot1: '焦らず着実に進むことで道が開けます。', name: 'たろうさん', message: '1' },
    {
      slot0: '小吉',
      slot1: '小さな幸せを大切に。身近なところに喜びが隠れています。',
      name: 'はなこさん',
      message: '1',
    },
    {
      slot0: '吉',
      slot1: '今は種まきの時期。丁寧に取り組む姿勢が後の大きな実りへと繋がります。',
      name: 'けんじさん',
      message: '1',
    },
    {
      slot0: '末吉',
      slot1: '焦りは禁物。じっくりと準備を整えれば、必ず好転の兆しが訪れます。',
      name: 'みきさん',
      message: '1',
    },
    {
      slot0: '凶',
      slot1: '今は嵐の前の静けさ。無理に動かず、内側を整える時期と捉えましょう。',
      name: 'りくさん',
      message: '1',
    },
  ]

  const currentIndex = ref(0)

  const activeMessages = computed<DisplayedBotMessage[]>(() => {
    const entry = mockData[currentIndex.value % mockData.length]
    return [
      {
        id: `mock-${currentIndex.value}`,
        uiKey: 'kujibikiPanel',
        timestamp: Date.now(),
        delaySeconds: 0,
        bubble: {
          name: entry.name,
          message: entry.message,
          isToast: false,
          characterKey: '',
          iconKey: 'default',
          displaySeconds: props.settings.displaySeconds,
        },
        slots: {
          slot0: entry.slot0,
          slot1: entry.slot1,
        },
        display: { visible: true },
      },
    ]
  })

  const fortune = () => {
    currentIndex.value++
  }
</script>
