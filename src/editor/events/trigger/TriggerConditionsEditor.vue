<!-- src/editor/events/trigger/TriggerConditionsEditor.vue -->
<!-- コメントイベントとみくじアイテムで共通の条件(trigger)エディター -->
<template>
  <SettingItem
    icon="Filter"
    :labelKey="labelKey"
    :descriptionKey="descriptionKey"
    :infoKey="infoKey"
    :variant="variant"
  >
    <IconCheckGroup
      v-model="conditions"
      i18n-prefix="commentTrigger.conditions"
      :icons="triggerConditionIcons"
      :keys="commentTriggerConditions"
    />
  </SettingItem>

  <slot name="notice" />
  <!-- 各条件の詳細設定 -->
  <!-- チャットワード条件 -->
  <TriggerComment v-if="conditions.includes('comment')" v-model="comment" />

  <!-- アクセスレベル条件 -->
  <TriggerAccess v-if="conditions.includes('access')" v-model="access" />

  <!-- ギフト条件 -->
  <TriggerGift v-if="conditions.includes('gift')" v-model="gift" v-model:kinds="giftKinds" />

  <!-- ユーザーネーム条件 -->
  <TriggerUsername v-if="conditions.includes('username')" v-model="usernames" />

  <!-- 初見条件 -->
  <TriggerSyoken v-if="conditions.includes('syoken')" v-model="syoken" />

  <!-- カウント条件 -->
  <TriggerCount v-if="conditions.includes('count')" v-model="count" />

  <!-- 判定式条件 -->
  <TriggerExpression v-if="conditions.includes('expression')" v-model="expression" />

  <!-- サーバー接続条件 -->
  <TriggerServer v-if="conditions.includes('server')" v-model="server" />

  <!-- 時間帯条件 -->
  <TriggerTimeRange v-if="conditions.includes('timeRange')" v-model="timeRange" />

  <NoParamsCard v-if="modelValue.conditions.length === 0" :message="emptyMessage" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'

  import {
    commentTriggerConditions,
    isCommentTriggerCondition,
    CommentTriggerCondition,
    CommentTriggerType,
  } from '@/types/OmikujiData'

  import TriggerComment from '@/editor/events/trigger/TriggerComment.vue'
  import TriggerAccess from '@/editor/events/trigger/TriggerAccess.vue'
  import TriggerGift from '@/editor/events/trigger/TriggerGift.vue'
  import TriggerUsername from '@/editor/events/trigger/TriggerUsername.vue'
  import TriggerSyoken from '@/editor/events/trigger/TriggerSyoken.vue'
  import TriggerCount from '@/editor/events/trigger/TriggerCount.vue'
  import TriggerExpression from '@/editor/events/trigger/TriggerExpression.vue'
  import TriggerServer from '@/editor/events/trigger/TriggerServer.vue'
  import TriggerTimeRange from '@/editor/events/trigger/TriggerTimeRange.vue'

  import SettingItem from '@/editor/parts/SettingItem.vue'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import { triggerConditionIcons } from '@/maps/engine/trigger/TriggerConditionIcons'
  import IconCheckGroup from '@/editor/parts/IconCheckGroup.vue'

  const props = defineProps<{
    modelValue: CommentTriggerType
    labelKey: string
    descriptionKey: string
    infoKey: string
    emptyMessage: string
    variant?: 'warning'
  }>()

  const emit = defineEmits<{ 'update:modelValue': [value: CommentTriggerType] }>()

  // 各プロパティのcomputed getter/setter
  const createComputed = <T extends keyof CommentTriggerType>(key: T) =>
    computed({
      get: () => props.modelValue[key],
      set: (value) => emit('update:modelValue', { ...props.modelValue, [key]: value }),
    })

  // 各プロパティのcomputed
  // この版で扱えない条件(新しい版のデータなど)は表示せず、保存時にそのまま残す
  const rawConditions = createComputed('conditions')
  const conditions = computed<CommentTriggerCondition[]>({
    get: () => rawConditions.value.filter(isCommentTriggerCondition),
    set: (next) => {
      rawConditions.value = [...rawConditions.value.filter((c) => !isCommentTriggerCondition(c)), ...next]
    },
  })
  const comment = createComputed('comment')
  const access = createComputed('access')
  const gift = createComputed('gift')
  const giftKinds = createComputed('giftKinds')
  const usernames = createComputed('usernames')
  const syoken = createComputed('syoken')
  const count = createComputed('count')
  const expression = createComputed('expression')
  const server = createComputed('server')
  const timeRange = createComputed('timeRange')
</script>
