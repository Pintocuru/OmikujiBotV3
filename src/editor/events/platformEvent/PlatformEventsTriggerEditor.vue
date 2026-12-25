<!-- src/editor/events/platformEvent/PlatformEventsTriggerEditor.vue -->
<template>
  <SettingItem
    icon="Zap"
    labelKey="platformEventsTrigger.label"
    descriptionKey="platformEventsTrigger.description"
    infoKey="platformEventsTrigger.info"
  >
    <div class="flex flex-col gap-3">
      <div v-for="group in kindGroups" :key="group.labelKey">
        <div class="mb-1 text-xs font-bold opacity-70">{{ t(group.labelKey) }}</div>
        <IconCheckGroup
          v-model="kinds"
          i18n-prefix="mapText.platformEventKind"
          :icons="kindIcons"
          :keys="group.kinds"
        />
      </div>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconCheckGroup from '@/editor/parts/IconCheckGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import { PlatformEventKindType, PlatformEventsTriggerType } from '@/types/OmikujiData'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: PlatformEventsTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  // プラットフォームイベントは Twitch / ニコニコ生放送限定（OneSDK events の kind 構成）
  const kindGroups: { labelKey: string; kinds: PlatformEventKindType[] }[] = [
    {
      labelKey: 'platformEventsTrigger.twitch',
      kinds: ['raid', 'sub', 'resub', 'subgift', 'watchStreak', 'milestone', 'adBreak', 'redirect'],
    },
    {
      labelKey: 'platformEventsTrigger.niconico',
      kinds: ['nicoad', 'cruise', 'ichiba', 'programExtended', 'rankingIn', 'rankingUpdated', 'visited'],
    },
  ]

  const kindIcons: Record<PlatformEventKindType, LucideIconName> = {
    raid: 'Users',
    sub: 'Star',
    resub: 'Repeat',
    subgift: 'Gift',
    watchStreak: 'Flame',
    milestone: 'Flag',
    adBreak: 'Megaphone',
    redirect: 'ArrowRight',
    nicoad: 'Coins',
    cruise: 'Rocket',
    ichiba: 'ShoppingBag',
    programExtended: 'Clock',
    rankingIn: 'Trophy',
    rankingUpdated: 'TrendingUp',
    visited: 'UserPlus',
  }

  const kinds = computed<PlatformEventKindType[]>({
    get: () => props.modelValue.kinds,
    set: (value) => {
      if (!props.selectedItemKey) return
      updateEventProperty('platformEvents', props.selectedItemKey, 'trigger', { ...props.modelValue, kinds: value })
    },
  })
</script>
