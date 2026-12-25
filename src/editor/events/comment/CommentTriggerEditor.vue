<!-- src/editor/events/comment/CommentTriggerEditor.vue -->
<template>
  <!-- 適用する発動条件 -->
  <SettingItem
    icon="Filter"
    labelKey="commentTrigger.setting.label"
    descriptionKey="commentTrigger.setting.description"
    infoKey="commentTrigger.setting.info"
  >
    <IconCheckGroup
      v-model="conditions"
      i18n-prefix="commentTrigger.conditions"
      :icons="triggerConditionIcons"
      :keys="commentTriggerConditions"
    />
  </SettingItem>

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

  <!-- 条件未記入ですべてのコメントで適用 -->
  <NoParamsCard v-if="conditions.length === 0" :message="t('commentTrigger.noParams.message')" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'

  import {
    commentTriggerConditions,
    isCommentTriggerCondition,
    CommentTriggerCondition,
    CommentTriggerType,
  } from '@/types/OmikujiData'

  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import TriggerComment from '@/editor/events/trigger/TriggerComment.vue'
  import TriggerAccess from '@/editor/events/trigger/TriggerAccess.vue'
  import TriggerGift from '@/editor/events/trigger/TriggerGift.vue'
  import TriggerUsername from '@/editor/events/trigger/TriggerUsername.vue'
  import TriggerSyoken from '@/editor/events/trigger/TriggerSyoken.vue'
  import TriggerCount from '@/editor/events/trigger/TriggerCount.vue'
  import TriggerExpression from '@/editor/events/trigger/TriggerExpression.vue'
  import TriggerServer from '@/editor/events/trigger/TriggerServer.vue'

  import SettingItem from '@/editor/parts/SettingItem.vue'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import { triggerConditionIcons } from '@/maps/engine/trigger/TriggerConditionIcons'
  import IconCheckGroup from '@/editor/parts/IconCheckGroup.vue'

  const props = defineProps<{
    modelValue: CommentTriggerType
    selectedItemKey: string | null
  }>()

  // Pinia store
  const { updateEventProperty } = useOmikujiStore()

  // i18n の初期化
  const { t } = useI18n()

  // 各プロパティのcomputed getter/setter
  const createComputed = <T extends keyof CommentTriggerType>(key: T) =>
    computed({
      get: () => props.modelValue[key],
      set: (value) => {
        if (!props.selectedItemKey) return
        const updated = { ...props.modelValue, [key]: value }
        updateEventProperty('comments', props.selectedItemKey, 'trigger', updated)
      },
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
</script>
