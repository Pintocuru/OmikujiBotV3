<!-- src/editor/content/components/summary/CharacterSummary.vue -->
<!-- 選択中アイテムに関係するシナリオで使われているキャラクター。クリックでキャラクター管理へ移動し、一括変更もできる -->
<template>
  <!-- タイトル & キー名 -->
  <SettingItem layout="vertical" icon="Users" labelKey="characterSummary.characters">
    <!-- キャラクター(左)と一括変更ボタン(右)を1行に。狭いときだけ折り返す -->
    <div class="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
      <div class="flex min-w-0 flex-1 flex-wrap items-start gap-2">
        <template v-if="characters.length">
          <button
            v-for="character in characters"
            :key="character.key"
            type="button"
            class="flex w-20 shrink-0 flex-col items-center gap-1 rounded-lg border-2 p-1 transition"
            :class="
              character.exists
                ? 'cursor-pointer border-base-300 hover:border-primary focus-visible:border-primary'
                : 'cursor-default border-transparent'
            "
            :disabled="!character.exists"
            :title="
              character.exists ? character.name : t('characterSummary.undefinedCharacter', { key: character.key })
            "
            @click="goToCharacter(character)"
          >
            <div class="relative h-12 w-12 overflow-hidden rounded-lg bg-base-300">
              <LayerImage v-if="character.images.length" :layers="character.images" />
              <!-- キーが見つからない場合はハテナアイコン -->
              <div v-else class="flex h-full w-full items-center justify-center text-base-content/60">
                <ImageOff v-if="character.exists" class="h-6 w-6" />
                <CircleHelp v-else class="h-7 w-7 text-warning" />
              </div>
            </div>

            <span class="w-full truncate text-center text-xs font-medium">{{ character.name }}</span>
            <span v-if="!character.exists" class="w-full truncate text-center text-xs text-warning">
              {{ t('characterSummary.undefinedCharacter', { key: character.key }) }}
            </span>
            <span v-else-if="!character.images.length" class="w-full truncate text-center text-xs opacity-60">
              {{ t('characterSummary.noImage') }}
            </span>
          </button>
        </template>
        <p v-else class="text-sm opacity-60">{{ t('characterSummary.noCharacters') }}</p>

        <span v-if="unsetCharacterCount > 0" class="badge badge-sm badge-warning self-center">
          <TriangleAlert class="h-3.5 w-3.5" />
          {{ t('characterSummary.unsetCharacters', { count: unsetCharacterCount }) }}
        </span>
      </div>

      <!-- 一括変更。問題がなければアイコン+件数だけ、問題があれば点滅してラベルも出る -->
      <div v-if="allScenarios.length" class="flex shrink-0 gap-1">
        <CharacterChanger :scenarios="allScenarios" compact />
        <IconKeyChanger :scenarios="allScenarios" compact />
      </div>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { CircleHelp, ImageOff, TriangleAlert } from '@lucide/vue'
  import { useCharacterStats } from '@/editor/helpers/CharacterChanger/composables/useCharacterStats'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
  import CharacterChanger from '@/editor/helpers/CharacterChanger/CharacterChanger.vue'
  import IconKeyChanger from '@/editor/helpers/IconKeyChanger/IconKeyChanger.vue'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import { useCharacterTargets } from '../../composables/useCharacterTargets'
  import SettingItem from '@/editor/parts/SettingItem.vue'

  const { t } = useI18n()
  const navigationStore = useNavigationStore()
  const { getCharacter, getCharacterName, iconSrc } = useCharacterLookup()
  const { allScenarios } = useCharacterTargets()
  const { uniqueCharacterKeys, unsetCharacterCount } = useCharacterStats(allScenarios)

  const characters = computed(() =>
    uniqueCharacterKeys.value.map((key) => {
      const character = getCharacter(key)
      return {
        key,
        exists: !!character,
        name: character ? getCharacterName(key) || key : '？',
        images: character ? iconSrc(key, 'default') : [],
      }
    })
  )

  // キャラクター管理(characters)の該当キャラクターへ移動する
  const goToCharacter = (character: { key: string; exists: boolean }) => {
    if (!character.exists) return
    navigationStore.selectCategory('characters')
    navigationStore.selectItem(character.key)
  }
</script>
