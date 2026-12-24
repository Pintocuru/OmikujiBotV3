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
        <div class="flex flex-wrap gap-2">
          <label v-for="key in group.kinds" :key="key" class="cursor-pointer">
            <input type="checkbox" class="hidden" :checked="modelValue.kinds.includes(key)" @change="toggle(key)" />
            <span
              class="badge badge-lg select-none"
              :class="modelValue.kinds.includes(key) ? 'badge-primary' : 'badge-ghost'"
            >
              {{ t(`mapText.platformEventKind.${key}.label`) }}
            </span>
          </label>
        </div>
      </div>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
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

  const toggle = (key: PlatformEventKindType) => {
    if (!props.selectedItemKey) return
    const set = new Set(props.modelValue.kinds)
    if (set.has(key)) set.delete(key)
    else set.add(key)
    updateEventProperty('platformEvents', props.selectedItemKey, 'trigger', { ...props.modelValue, kinds: [...set] })
  }
</script>
