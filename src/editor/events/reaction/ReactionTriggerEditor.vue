<!-- src/editor/events/reaction/ReactionTriggerEditor.vue -->
<template>
  <!-- リアクション選択 -->
  <SettingItem
    icon="ThumbsUp"
    labelKey="reactionTrigger.targetLabel"
    descriptionKey="reactionTrigger.targetDescription"
  >
    <div class="flex flex-wrap gap-2">
      <label v-for="(label, key) in reactionMap.youtube" :key="key" class="cursor-pointer">
        <input type="checkbox" class="hidden" :checked="reactions.includes(key)" @change="toggleReaction(key)" />
        <span class="badge badge-lg select-none" :class="reactions.includes(key) ? 'badge-primary' : 'badge-ghost'">
          {{ label }}
        </span>
      </label>
    </div>
  </SettingItem>

  <!-- 条件 -->
  <SettingItem
    icon="Activity"
    labelKey="reactionTrigger.conditionLabel"
    descriptionKey="reactionTrigger.conditionDescription"
  >
    <select class="select select-bordered select-sm w-full" v-model="comparison">
      <option v-for="key in reactionConditions" :key="key" :value="key">
        {{ t(`mapText.reactionCondition.${key}.label`) }}
      </option>
    </select>

    <!-- 説明 -->
    <p class="text-xs opacity-70 mt-1">
      {{ t(`mapText.reactionCondition.${comparison}.description`) }}
    </p>
  </SettingItem>

  <!-- 数値指定 -->
  <SettingItem
    v-if="comparison === 'milestone' || comparison === 'equal' || comparison === 'windowReach'"
    icon="Sliders"
    labelKey="reactionTrigger.thresholdLabel"
    descriptionKey="reactionTrigger.thresholdDescription"
  >
    <input
      type="number"
      min="0"
      class="input input-bordered input-sm w-full"
      v-model.number="value"
      :placeholder="t('reactionTrigger.thresholdPlaceholder')"
    />
  </SettingItem>

  <!-- 直近の秒数 -->
  <SettingItem
    v-if="comparison === 'windowReach'"
    icon="Clock"
    labelKey="reactionTrigger.windowLabel"
    descriptionKey="reactionTrigger.windowDescription"
  >
    <input
      type="number"
      min="1"
      max="600"
      class="input input-bordered input-sm w-full"
      v-model.number="windowSeconds"
      :placeholder="t('reactionTrigger.windowPlaceholder')"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { ReactionKeyType, ReactionTriggerType, reactionConditions } from '@/types/OmikujiData'
  import { reactionMap } from '@/maps/OmikujiData'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: ReactionTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const createComputed = <T extends keyof ReactionTriggerType>(key: T) =>
    computed({
      get: () => props.modelValue[key],
      set: (value) => {
        if (!props.selectedItemKey) return
        const updated = { ...props.modelValue, [key]: value }
        updateEventProperty('reactions', props.selectedItemKey, 'trigger', updated)
      },
    })

  const reactions = createComputed('reactions')
  const comparison = createComputed('comparison')
  const value = createComputed('value')
  const windowSeconds = createComputed('windowSeconds')

  // toggle
  const toggleReaction = (key: ReactionKeyType) => {
    const set = new Set(reactions.value)
    if (set.has(key)) set.delete(key)
    else set.add(key)
    reactions.value = Array.from(set)
  }
</script>
