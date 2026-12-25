<!-- src/editor/events/service/ServiceTrigger.vue -->
<template>
  <!-- 条件タイプ選択（単一選択） -->
  <SettingItem
    icon="Filter"
    labelKey="serviceTrigger.conditionLabel"
    descriptionKey="serviceTrigger.conditionDescription"
  >
    <IconRadioGroup
      v-model="condition"
      i18n-prefix="serviceTrigger.conditions"
      :icons="conditionIcons"
      :keys="serviceTriggerConditions"
    />
  </SettingItem>

  <!-- 高評価条件 -->
  <TriggerMetaCondition
    v-if="selectedCondition === 'upVote'"
    v-model="upVote"
    :label="t('serviceTrigger.upVoteLabel')"
    :description="t('serviceTrigger.upVoteDescription')"
    icon="ThumbsUp"
    :has-peak="true"
  />

  <!-- 視聴者数条件 -->
  <TriggerMetaCondition
    v-if="selectedCondition === 'viewer'"
    v-model="viewer"
    icon="Users"
    :label="t('serviceTrigger.viewerLabel')"
    :description="t('serviceTrigger.viewerDescription')"
    :has-peak="true"
  />

  <!-- 登録者数の場合の説明 -->
  <InformationCard v-if="selectedCondition === 'follower'">
    <p class="leading-relaxed">
      <code class="label bg-accent text-accent-content">{{ t('serviceTrigger.follower.title') }}</code><br />
      {{ t('serviceTrigger.follower.line1') }}<br />
      {{ t('serviceTrigger.follower.line2') }}<br />
      {{ t('serviceTrigger.follower.line3') }}
    </p>
  </InformationCard>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import {
    ServiceConditionType,
    ServiceTriggerConditionType,
    ServiceTriggerSchema,
    ServiceTriggerType,
    serviceTriggerConditions,
  } from '@/types/OmikujiData'
  import TriggerMetaCondition from './ServiceTriggerCondition.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import InformationCard from '@/editor/parts/InformationCard.vue'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: ServiceTriggerType
    selectedItemKey: string | null
  }>()

  // Pinia store
  const { updateEventProperty } = useOmikujiStore()

  const updateTrigger = (next: ServiceTriggerType) => {
    if (!props.selectedItemKey) return
    updateEventProperty('services', props.selectedItemKey, 'trigger', next)
  }

  // 単一 condition
  const selectedCondition = computed(() => props.modelValue.condition)
  const conditionIcons: Record<ServiceTriggerConditionType, LucideIconName> = {
    upVote: 'ThumbsUp',
    viewer: 'Users',
    follower: 'Star',
  }
  const condition = computed<ServiceTriggerConditionType | ''>({
    get: () => props.modelValue.condition,
    set: (value) => {
      if (value !== '' && value !== props.modelValue.condition) setCondition(value)
    },
  })

  // 各条件の値(選ばれている condition のときだけ値を持つ)
  const upVote = computed({
    get: () => (props.modelValue.condition === 'upVote' ? props.modelValue.upVote : undefined),
    set: (value?: ServiceConditionType) => {
      if (value) updateTrigger({ condition: 'upVote', upVote: value })
    },
  })
  const viewer = computed({
    get: () => (props.modelValue.condition === 'viewer' ? props.modelValue.viewer : undefined),
    set: (value?: ServiceConditionType) => {
      if (value) updateTrigger({ condition: 'viewer', viewer: value })
    },
  })

  // 単一選択(選んだ condition の初期値で作り直す)
  const setCondition = (condition: ServiceTriggerConditionType) => {
    updateTrigger(ServiceTriggerSchema.parse({ condition }))
  }
</script>
