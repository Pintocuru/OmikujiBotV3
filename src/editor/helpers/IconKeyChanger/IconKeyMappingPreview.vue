<!-- src/editor/helpers/IconKeyChanger/IconKeyMappingPreview.vue -->
<template>
  <div class="alert alert-warning">
    <TriangleAlert class="w-4 h-4" />
    <div class="flex-1">
      <span class="font-semibold">{{ t('mapping.review') }}</span>
      <ul class="text-sm mt-2 space-y-1">
        <li v-for="change in changes" :key="change.compositeKey" class="flex flex-wrap items-center gap-1">
          <span>{{ change.characterName }} / {{ change.iconKey }}</span>
          <span>→</span>
          <span class="font-semibold">{{ change.newKey }}</span>
          <UsageBadge :count="usageCount[change.compositeKey] ?? 0" />
        </li>
      </ul>
      <p class="text-sm mt-3 font-semibold text-warning-content">
        {{ t('mapping.caution') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { TriangleAlert } from '@lucide/vue'
  import UsageBadge from '@/editor/helpers/shared/UsageBadge.vue'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
  import { parseCompositeKey } from './compositeKey'

  const { t } = useI18n()

  const props = defineProps<{
    iconKeyMappings: Record<string, string>
    usageCount: Record<string, number>
  }>()

  const { getCharacterName } = useCharacterLookup()

  // 変更後が選ばれているものだけ(変更前は「キャラ名 / iconKey」で表示)
  const changes = computed(() =>
    Object.entries(props.iconKeyMappings)
      .filter(([, newKey]) => newKey)
      .map(([compositeKey, newKey]) => {
        const { characterKey, iconKey } = parseCompositeKey(compositeKey)
        return {
          compositeKey,
          newKey,
          iconKey: iconKey || t('mapping.emptyKey'),
          characterName: getCharacterName(characterKey) || characterKey || t('mapping.emptyKey'),
        }
      })
  )
</script>
