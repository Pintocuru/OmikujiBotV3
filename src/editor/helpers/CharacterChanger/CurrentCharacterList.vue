<!-- src/editor/helpers/CharacterChanger/CurrentCharacterList.vue -->
<template>
  <div class="rounded-lg">
    <!-- 現在使用されているキャラクター -->
    <div class="flex flex-wrap gap-2">
      <span
        v-for="charKey in characterKeys"
        :key="charKey"
        :class="[
          'badge badge-lg h-auto gap-2 py-1 pl-1',
          getCharacterName(charKey) ? 'badge-outline' : 'badge-error animate-pulse',
        ]"
      >
        <CharacterThumb :character="getCharacter(charKey)" :size="28" />
        <template v-if="getCharacterName(charKey)">{{ getCharacterName(charKey) }}</template>
        <template v-else>
          <TriangleAlert class="w-4 h-4 shrink-0" />
          {{ t('mapping.undefinedKey', { key: charKey || t('mapping.emptyKey') }) }}
        </template>
        <UsageBadge :count="usageCount[charKey] ?? 0" />
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { TriangleAlert } from '@lucide/vue'
  import CharacterThumb from '@/editor/parts/CharacterPicker/CharacterThumb.vue'
  import UsageBadge from '@/editor/helpers/shared/UsageBadge.vue'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'

  const { t } = useI18n()

  defineProps<{
    characterKeys: string[]
    usageCount: Record<string, number>
  }>()

  const { getCharacter, getCharacterName } = useCharacterLookup()
</script>

<style scoped src="@/editor/helpers/shared/softPulse.css"></style>
