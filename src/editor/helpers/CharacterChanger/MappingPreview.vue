<!-- src/editor/helpers/CharacterChanger/MappingPreview.vue -->
<template>
  <div class="alert alert-warning">
    <TriangleAlert class="w-4 h-4" />
    <div class="flex-1">
      <span class="font-semibold">{{ t('mapping.review') }}</span>
      <ul class="text-sm mt-2 space-y-1">
        <li v-for="[oldCharKey, newCharKey] in changes" :key="oldCharKey" class="flex flex-wrap items-center gap-1">
          <span>{{ oldCharKey === '' ? t('mapping.unsetKey') : getCharacterName(oldCharKey) || oldCharKey }}</span>
          <span>→</span>
          <span class="font-semibold">{{ getCharacterName(newCharKey) }}</span>
          <UsageBadge :count="usageCount[oldCharKey] ?? 0" />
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

  const { t } = useI18n()

  const props = defineProps<{
    characterMappings: Record<string, string>
    usageCount: Record<string, number>
  }>()

  const { getCharacterName } = useCharacterLookup()

  // 変更後が選ばれているものだけ
  const changes = computed(() => Object.entries(props.characterMappings).filter(([, newKey]) => newKey))
</script>
