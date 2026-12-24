<!-- src/editor/events/platformEvent/PlatformEventsTriggerEditor.vue -->
<template>
  <SettingItem icon="Zap" labelKey="platformEventsTrigger.label" descriptionKey="platformEventsTrigger.description">
    <div class="flex flex-wrap gap-2">
      <label v-for="key in platformEventKinds" :key="key" class="cursor-pointer">
        <input type="checkbox" class="hidden" :checked="modelValue.kinds.includes(key)" @change="toggle(key)" />
        <span
          class="badge badge-lg select-none"
          :class="modelValue.kinds.includes(key) ? 'badge-primary' : 'badge-ghost'"
        >
          {{ t(`mapText.platformEventKind.${key}.label`) }}
        </span>
      </label>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { PlatformEventsTriggerType, platformEventKinds } from '@/types/OmikujiData'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: PlatformEventsTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const toggle = (key: (typeof platformEventKinds)[number]) => {
    if (!props.selectedItemKey) return
    const set = new Set(props.modelValue.kinds)
    if (set.has(key)) set.delete(key)
    else set.add(key)
    updateEventProperty('platformEvents', props.selectedItemKey, 'trigger', { ...props.modelValue, kinds: [...set] })
  }
</script>
