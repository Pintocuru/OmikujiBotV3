<!-- src/editor/helpers/CharacterChanger/CharacterMappingEditor.vue -->
<template>
  <div class="space-y-3">
    <div class="flex items-center justify-between">
      <h4 class="font-semibold text-md">{{ t('characterChanger.mappingTitle') }}</h4>
      <IconButton action="clear" size="sm" :disabled="!hasChanges" @click="$emit('clearAll')" />
    </div>

    <div
      v-for="charKey in characterKeys"
      :key="charKey"
      class="flex items-center gap-3 p-4 bg-base-100 rounded-lg border-2 transition-all"
      :class="
        isUnset(charKey)
          ? 'border-warning shadow-warning/20 shadow-lg'
          : getCharacterName(charKey)
            ? 'border-base-300'
            : 'border-error shadow-error/20 shadow-lg'
      "
    >
      <!-- 変更前 -->
      <div class="flex-1 min-w-0">
        <p class="text-xs text-gray-500 mb-1">{{ t('mapping.before') }}</p>
        <div
          :class="[
            'badge badge-lg w-full justify-start gap-1 truncate',
            isUnset(charKey) ? 'badge-warning' : getCharacterName(charKey) ? 'badge-outline' : 'badge-error',
          ]"
        >
          <template v-if="isUnset(charKey)">
            <TriangleAlert class="w-4 h-4 shrink-0" />
            {{ t('mapping.unsetKey') }}
          </template>
          <template v-else-if="getCharacterName(charKey)">{{ getCharacterName(charKey) }}</template>
          <template v-else>
            <TriangleAlert class="w-4 h-4 shrink-0" />
            {{ t('mapping.undefinedKey', { key: charKey }) }}
          </template>
        </div>
        <p class="mt-1"><UsageBadge :count="usageCount[charKey] ?? 0" /></p>
      </div>

      <!-- 矢印 -->
      <div class="text-3xl text-gray-400 shrink-0">→</div>

      <!-- 変更後 -->
      <div class="flex-1 min-w-0">
        <p class="text-xs text-gray-500 mb-1">{{ t('mapping.after') }}</p>
        <select
          :value="getMappingValue(charKey)"
          @input="updateMapping(charKey, ($event.target as HTMLSelectElement).value)"
          class="select select-bordered w-full"
          :class="getMappingValue(charKey) ? 'select-primary' : ''"
        >
          <option value="">{{ t('mapping.noChange') }}</option>
          <option v-for="character in characterArray" :key="character.key" :value="character.key">
            {{ getCharacterName(character.key) }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
  import { TriangleAlert } from '@lucide/vue'
  import IconButton from '@/editor/parts/IconButton.vue'
  import UsageBadge from '@/editor/helpers/shared/UsageBadge.vue'

  const { t } = useI18n()

  const props = defineProps<{
    characterKeys: string[]
    characterMappings: Record<string, string>
    usageCount: Record<string, number>
    hasChanges: boolean
  }>()

  const emit = defineEmits<{
    clearAll: []
    updateMapping: [charKey: string, value: string]
  }>()

  const { characterArray, getCharacterName } = useCharacterLookup()

  // 空キー = キャラクター未選択のステップ
  const isUnset = (charKey: string) => charKey === ''

  // マッピング値を取得
  const getMappingValue = (charKey: string) => props.characterMappings[charKey] || ''

  // マッピング値を更新
  const updateMapping = (charKey: string, value: string) => {
    emit('updateMapping', charKey, value)
  }
</script>
