<!-- src/editor/events/reaction/ReactionTriggerEditor.vue -->
<template>
  <!-- 補足(プラットフォームの注意など) -->
  <InformationCard variant="info" class="mb-4 p-4">
    {{ t('reactionEditor.platformNotice') }}
  </InformationCard>

  <!-- リアクション選択 -->
  <SettingItem
    icon="ThumbsUp"
    labelKey="reactionTrigger.targetLabel"
    descriptionKey="reactionTrigger.targetDescription"
  >
    <div class="flex flex-wrap gap-2">
      <button
        v-for="(label, key) in reactionMap.youtube"
        :key="key"
        type="button"
        :aria-pressed="reactions.includes(key)"
        @click="toggleReaction(key)"
        class="badge cursor-pointer badge-lg select-none"
        :class="reactions.includes(key) ? 'badge-primary' : 'badge-ghost'"
      >
        {{ label }}
      </button>
    </div>
  </SettingItem>

  <!-- 条件 -->
  <SettingItem
    icon="Activity"
    labelKey="reactionTrigger.conditionLabel"
    descriptionKey="reactionTrigger.conditionDescription"
  >
    <IconRadioGroup
      v-model="comparisonModel"
      i18n-prefix="mapText.reactionCondition"
      :icons="conditionIcons"
      :keys="reactionConditions"
    />
  </SettingItem>

  <!-- 数値指定 -->
  <SettingItem
    v-if="comparison === 'milestone' || comparison === 'equal' || comparison === 'windowReach'"
    icon="Sliders"
    :label="t('reactionTrigger.countLabel')"
    :description="t(`reactionTrigger.countDescription.${comparison}`)"
  >
    <input
      type="number"
      min="0"
      class="input input-sm w-full"
      step="1"
      :value="value"
      @change="value = normalizeNumberInput($event, value)"
      :placeholder="t('reactionTrigger.countPlaceholder')"
    />
  </SettingItem>

  <!-- 直近の秒数 -->
  <SettingItem
    v-if="comparison === 'windowReach'"
    icon="Clock"
    labelKey="reactionTrigger.windowLabel"
    descriptionKey="reactionTrigger.windowDescription"
  >
    <div class="flex items-center gap-3">
      <input type="range" class="range range-primary grow" min="5" max="60" step="5" v-model.number="windowSeconds" />
      <span class="w-20 shrink-0 text-right tabular-nums"
        >{{ windowSeconds }}{{ t('reactionTrigger.secondUnit') }}</span
      >
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { normalizeNumberInput } from '@/editor/events/normalizeNumberInput'
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import InformationCard from '@/editor/parts/InformationCard.vue'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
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

  const conditionIcons: Record<(typeof reactionConditions)[number], LucideIconName> = {
    milestone: 'Flag',
    equal: 'Equal',
    windowReach: 'Flame',
  }

  const reactions = createComputed('reactions')
  const comparison = createComputed('comparison')
  const comparisonModel = computed<(typeof reactionConditions)[number] | ''>({
    get: () => comparison.value,
    set: (value) => {
      if (value !== '') comparison.value = value
    },
  })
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
