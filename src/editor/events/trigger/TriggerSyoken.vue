<!-- src/editor/events/trigger/TriggerSyoken.vue -->
<template>
  <SettingItem
    icon="UserPlus"
    labelKey="triggerSyoken.label"
    descriptionKey="triggerSyoken.description"
    infoKey="triggerSyoken.info"
    :infoUrl="TRIGGER_CHECKER_SYOKEN_HELP_URL"
  >
    <IconCheckGroup
      v-model="selected"
      i18n-prefix="mapText.syokenCondition"
      :icons="syokenIcons"
      :keys="syokenConditions"
      color="secondary"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconCheckGroup from '@/editor/parts/IconCheckGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import { syokenConditions } from '@/types/engine/trigger/SyokenCondition'
  import { SyokenConditionType } from '@/types/engine/trigger'
  import { TRIGGER_CHECKER_SYOKEN_HELP_URL } from '@/editor/constants/docsUrl'

  const props = defineProps<{
    modelValue: SyokenConditionType[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: SyokenConditionType[]]
  }>()

  const syokenIcons: Record<SyokenConditionType, LucideIconName> = {
    syoken: 'UserPlus',
    again: 'History',
    firstVisit: 'Flag',
  }

  const selected = computed<SyokenConditionType[]>({
    get: () => props.modelValue,
    set: (value) => emit('update:modelValue', value),
  })
</script>
