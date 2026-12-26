<!-- src/editor/events/trigger/TriggerAccess.vue -->
<template>
  <SettingItem icon="UserSquare" labelKey="triggerAccess.label" descriptionKey="triggerAccess.description">
    <IconCheckGroup
      v-model="selected"
      i18n-prefix="triggerAccess.conditions"
      :icons="accessIcons"
      :keys="accessConditions"
      color="secondary"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { accessConditions, AccessConditionType } from '@/types/engine/trigger'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconCheckGroup from '@/editor/parts/IconCheckGroup.vue'

  const props = defineProps<{
    modelValue?: AccessConditionType[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: AccessConditionType[]]
  }>()

  const accessIcons: Record<AccessConditionType, LucideIconName> = {
    basic: 'User',
    member: 'Star',
    moderator: 'Shield',
    owner: 'Crown',
    anonymous: 'VenetianMask',
  }

  const selected = computed<AccessConditionType[]>({
    get: () => props.modelValue ?? [],
    set: (value) => emit('update:modelValue', value),
  })
</script>
