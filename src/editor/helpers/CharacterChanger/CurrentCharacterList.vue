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
        {{ getCharacterName(charKey) || `⚠️ ${t('mapping.undefinedKey', { key: charKey || t('mapping.emptyKey') })}` }}
        <span class="ml-1 text-xs opacity-70">({{ usageCountLabel(usageCount[charKey]) }})</span>
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import CharacterThumb from '@/editor/parts/CharacterPicker/CharacterThumb.vue'
  import { useCharacterLookup } from './composables/useCharacterLookup'

  const { t } = useI18n()

  defineProps<{
    characterKeys: string[]
    usageCount: Record<string, number>
  }>()

  const { getCharacter, getCharacterName } = useCharacterLookup()

  const usageCountLabel = (count: number) => t('mapping.usageCount', { count })
</script>

<style scoped src="@/editor/helpers/shared/softPulse.css"></style>
