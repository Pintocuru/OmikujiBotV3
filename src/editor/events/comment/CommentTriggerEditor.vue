<!-- src/editor/events/comment/CommentTriggerEditor.vue -->
<template>
  <TriggerConditionsEditor
    :modelValue="modelValue"
    labelKey="commentTrigger.setting.label"
    descriptionKey="commentTrigger.setting.description"
    infoKey="commentTrigger.setting.info"
    :emptyMessage="t('commentTrigger.noParams.message')"
    @update:modelValue="update"
  />
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { CommentTriggerType } from '@/types/OmikujiData'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import TriggerConditionsEditor from '@/editor/events/trigger/TriggerConditionsEditor.vue'

  const props = defineProps<{
    modelValue: CommentTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()
  const { t } = useI18n()

  const update = (value: CommentTriggerType) => {
    if (props.selectedItemKey) updateEventProperty('comments', props.selectedItemKey, 'trigger', value)
  }
</script>
