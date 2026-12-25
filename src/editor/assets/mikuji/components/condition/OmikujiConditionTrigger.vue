<!-- src/editor/assets/mikuji/components/condition/OmikujiConditionTrigger.vue -->
<template>
  <TriggerConditionsEditor
    :modelValue="trigger"
    labelKey="omikujiItem.trigger.label"
    descriptionKey="omikujiItem.trigger.description"
    infoKey="omikujiItem.trigger.info"
    :emptyMessage="t('omikujiItem.trigger.help.empty')"
    :variant="trigger.conditions.length === 0 ? 'warning' : undefined"
    @update:modelValue="setTrigger"
  >
    <template #notice>
      <!-- コメント以外のイベントから使う箱では、無視される条件を知らせる -->
      <div v-if="showIgnoredWarning" role="alert" class="alert alert-warning alert-soft text-sm">
        {{ t('omikujiItem.trigger.help.ignoredOutsideComment') }}
      </div>
    </template>
  </TriggerConditionsEditor>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { OmikujiItemType } from '@/types/OmikujiData'
  import { isCommentOnlyCondition } from '@/generator/scripts/trigger/TriggerChecker'
  import { useReferenceGraph } from '@/editor/helpers/referenceGraph/useReferenceGraph'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import TriggerConditionsEditor from '@/editor/events/trigger/TriggerConditionsEditor.vue'
  import { useOmikujiLottery } from '../../composables/useOmikujiLottery'

  const props = defineProps<{ omikujiItem: OmikujiItemType }>()
  const emit = defineEmits<{ update: [item: OmikujiItemType] }>()
  const { t } = useI18n()

  const { trigger, setTrigger } = useOmikujiLottery(
    () => props.omikujiItem,
    (item) => emit('update', item)
  )

  const navigation = useNavigationStore()
  const { eventsOfBox } = useReferenceGraph()
  const showIgnoredWarning = computed(
    () =>
      trigger.value.conditions.some(isCommentOnlyCondition) &&
      eventsOfBox(navigation.selectedItemKey ?? '').some((event) => event.category !== 'comments')
  )
</script>
