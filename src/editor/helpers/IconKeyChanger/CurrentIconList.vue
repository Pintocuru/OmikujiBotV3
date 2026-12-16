<!-- src/editor/helpers/IconKeyChanger/CurrentIconList.vue -->
<template>
  <div class="rounded-lg space-y-4">
    <p v-if="groups.length === 0" class="text-sm text-gray-500">
      {{ t('iconKeyChanger.emptyList') }}
    </p>
    <div v-for="group in groups" :key="group.characterKey">
      <div class="mb-1 flex items-center gap-2">
        <span class="text-xs text-gray-500">
          {{ getCharacterName(group.characterKey) || group.characterKey || t('mapping.emptyKey') }}
        </span>
      </div>
      <div class="flex flex-wrap gap-2">
        <span
          v-for="icon in group.icons"
          :key="icon.iconKey"
          :class="[
            'badge badge-lg h-auto gap-2 py-1 pl-1',
            icon.invalid ? 'badge-error animate-pulse' : 'badge-outline',
          ]"
        >
          <CharacterThumb
            :character="getCharacter(group.characterKey)"
            :icon-key="icon.iconKey"
            :unknown="icon.invalid"
            :size="28"
          />
          <TriangleAlert v-if="icon.invalid" class="w-4 h-4 shrink-0" />
          {{ icon.iconKey || t('mapping.emptyKey') }}
          <UsageBadge :count="icon.count" />
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { TriangleAlert } from '@lucide/vue'
  import CharacterThumb from '@/editor/parts/CharacterPicker/CharacterThumb.vue'
  import UsageBadge from '@/editor/helpers/shared/UsageBadge.vue'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
  import type { UsedIconGroup } from './composables/useUsedIconGroups'

  const { t } = useI18n()

  defineProps<{
    groups: UsedIconGroup[]
  }>()

  const { getCharacter, getCharacterName } = useCharacterLookup()
</script>

<style scoped src="@/editor/helpers/shared/softPulse.css"></style>
