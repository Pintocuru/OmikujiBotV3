<!-- src/editor/helpers/IconKeyChanger/IconKeyMappingEditor.vue -->
<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <h4 class="font-semibold text-md">{{ t('iconKeyChanger.mappingTitle') }}</h4>
      <IconButton action="clear" size="sm" :disabled="!hasChanges" @click="$emit('clearAll')" />
    </div>

    <div
      v-for="pair in pairs"
      :key="toCompositeKey(pair.characterKey, pair.iconKey)"
      class="flex items-start gap-3 p-4 bg-base-100 rounded-lg border-2 transition-all"
      :class="pair.invalid ? 'border-error shadow-error/20 shadow-lg' : 'border-base-300'"
    >
      <!-- 変更前 -->
      <div class="w-40 shrink-0">
        <p class="text-xs text-gray-500 mb-1">{{ t('mapping.before') }}</p>
        <div
          class="badge badge-lg h-auto w-full justify-start gap-2 py-1 pl-1"
          :class="pair.invalid ? 'badge-error' : 'badge-outline'"
        >
          <CharacterThumb
            :character="getCharacter(pair.characterKey)"
            :icon-key="pair.iconKey"
            :unknown="pair.invalid"
            :size="28"
          />
          <TriangleAlert v-if="pair.invalid" class="w-4 h-4 shrink-0" />
          <span class="truncate">{{ pair.iconKey || t('mapping.emptyKey') }}</span>
        </div>
        <p class="mt-1 flex items-center gap-1 text-xs text-gray-400">
          <span class="truncate">{{ getCharacterName(pair.characterKey) || pair.characterKey }}</span>
          <UsageBadge :count="pair.count" />
        </p>
      </div>

      <!-- 矢印 -->
      <div class="text-3xl text-gray-400 shrink-0">→</div>

      <!-- 変更後 -->
      <div class="flex-1 min-w-0">
        <p class="text-xs text-gray-500 mb-1">{{ t('mapping.after') }}</p>
        <IconKeyChoices
          :character="getCharacter(pair.characterKey)"
          :current-key="pair.iconKey"
          :model-value="getMappingValue(toCompositeKey(pair.characterKey, pair.iconKey))"
          @update:model-value="
            (value: string) => $emit('updateMapping', toCompositeKey(pair.characterKey, pair.iconKey), value)
          "
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { TriangleAlert } from '@lucide/vue'
  import CharacterThumb from '@/editor/parts/CharacterPicker/CharacterThumb.vue'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
  import IconKeyChoices from './IconKeyChoices.vue'
  import IconButton from '@/editor/parts/IconButton.vue'
  import UsageBadge from '@/editor/helpers/shared/UsageBadge.vue'
  import { toCompositeKey } from './compositeKey'
  import type { UsedIconPair } from './composables/useUsedIconGroups'

  const { t } = useI18n()

  const props = defineProps<{
    pairs: UsedIconPair[]
    iconKeyMappings: Record<string, string>
    hasChanges: boolean
  }>()

  defineEmits<{
    clearAll: []
    updateMapping: [compositeKey: string, value: string]
  }>()

  const { getCharacter, getCharacterName } = useCharacterLookup()

  const getMappingValue = (compositeKey: string) => props.iconKeyMappings[compositeKey] || ''
</script>
