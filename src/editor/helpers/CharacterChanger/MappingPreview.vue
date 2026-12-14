<!-- src/editor/helpers/CharacterChanger/MappingPreview.vue -->
<template>
  <div class="alert alert-warning">
    <AlertTriangle class="w-4 h-4" />
    <div class="flex-1">
      <span class="font-semibold">{{ t('mapping.review') }}</span>
      <ul class="text-sm mt-2 space-y-1">
        <li v-for="(newCharId, oldCharKey) in characterMappings" :key="oldCharKey">
          <span v-if="newCharId">
            {{
              t('mapping.itemChange', {
                before: oldCharKey === '' ? t('mapping.unsetKey') : getCharacterName(oldCharKey) || oldCharKey,
                after: getCharacterName(newCharId),
                usageCount: usageCountLabel(usageCount[oldCharKey]),
              })
            }}
          </span>
        </li>
      </ul>
      <p class="text-sm mt-3 font-semibold text-warning-content">
        {{ t('mapping.caution') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useCharacterLookup } from './composables/useCharacterLookup'
  import { AlertTriangle } from '@lucide/vue'

  const { t } = useI18n()

  defineProps<{
    characterMappings: Record<string, string>
    usageCount: Record<string, number>
  }>()

  const { getCharacterName } = useCharacterLookup()

  const usageCountLabel = (count: number) => t('mapping.usageCount', { count })
</script>
