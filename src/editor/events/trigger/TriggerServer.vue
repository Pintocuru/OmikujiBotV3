<!-- src/editor/events/trigger/TriggerServer.vue -->
<template>
  <SettingItem icon="Activity" labelKey="triggerServer.label" descriptionKey="triggerServer.description">
    <IconRadioGroup
      v-model="selected"
      i18n-prefix="triggerServer.options"
      :icons="serverIcons"
      :keys="serverOptions"
      color="secondary"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

  const props = defineProps<{
    modelValue: boolean
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
  }>()

  const serverOptions = ['connected', 'offline'] as const
  type ServerOption = (typeof serverOptions)[number]

  const serverIcons: Record<ServerOption, LucideIconName> = {
    connected: 'Power',
    offline: 'PowerOff',
  }

  // 保存形式は boolean のまま、選択UIのキーと相互変換する
  const selected = computed<ServerOption | ''>({
    get: () => (props.modelValue ? 'connected' : 'offline'),
    set: (value) => {
      if (value === '') return
      emit('update:modelValue', value === 'connected')
    },
  })
</script>
