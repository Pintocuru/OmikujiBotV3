<!-- src/editor/apps/JsonMerge/JsonMergeCharacterRemap.vue -->
<template>
  <SettingItem
    icon="Users"
    :label="'キャラクターキーの置き換え'"
    :description="'マージ元のキャラクターを、このファイルのキャラクターに置き換えます'"
    layout="vertical"
  >
    <div class="space-y-2">
      <div v-for="sourceKey in jsonMergeSourceCharacterKeys" :key="sourceKey" class="flex items-center gap-2">
        <code class="w-24 shrink-0 text-sm">{{ sourceKey }}</code>
        <ArrowRight class="w-4 h-4 shrink-0 text-base-content/60" />
        <select
          class="select select-sm select-bordered w-full"
          :value="characterMap[sourceKey] ?? ''"
          @change="setTarget(sourceKey, ($event.target as HTMLSelectElement).value)"
        >
          <option value="">{{ '置き換えなし' }}</option>
          <option v-for="(character, key) in characters" :key="key" :value="key">
            {{ character.displayName || key }}
          </option>
        </select>
      </div>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { ArrowRight } from '@lucide/vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { jsonMergeSourceCharacterKeys } from '@/maps/OmikujiData'
  import type { CharacterType, JsonMergeItemType } from '@/types/OmikujiData'

  const props = defineProps<{
    characterMap: JsonMergeItemType['characterMap']
    characters: Record<string, CharacterType>
  }>()

  const emit = defineEmits<{
    update: [characterMap: JsonMergeItemType['characterMap']]
  }>()


  // 空(置き換えなし)にしたら、キーごと外す
  const setTarget = (sourceKey: string, targetKey: string) => {
    const next = { ...props.characterMap }
    if (targetKey) next[sourceKey] = targetKey
    else delete next[sourceKey]
    emit('update', next)
  }
</script>
