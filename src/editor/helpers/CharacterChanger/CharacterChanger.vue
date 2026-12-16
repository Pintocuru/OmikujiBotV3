<!-- src/editor/helpers/CharacterChanger/CharacterChanger.vue -->
<template>
  <!-- トリガーボタン -->
  <MappingChangerTrigger
    :icon="Users"
    :label="t('characterChanger.buttonLabel')"
    :tooltip="t(`characterChanger.tooltip.${status === 'ok' ? 'normal' : status}`)"
    :status="status"
    :compact="compact"
    @click="openModal"
  >
    <span v-if="hasInvalidCharacters" class="badge badge-sm gap-1">
      <TriangleAlert class="w-3 h-3" />
      {{ t('characterChanger.invalidCount', { count: invalidCharacterCount }) }}
    </span>
    <span v-else class="badge badge-sm badge-outline">{{ uniqueCharacterKeys.length }}</span>
    <span v-if="hasUnsetCharacters" class="badge badge-sm">
      {{ t('characterChanger.unsetCount', { count: unsetCharacterCount }) }}
    </span>
  </MappingChangerTrigger>

  <!-- モーダル -->
  <MappingChangerDialog
    :open="isModalOpen"
    :title="t('characterChanger.title')"
    icon="Users"
    :can-execute="hasChanges"
    @close="closeModal"
    @execute="execute"
  >
    <!-- 現在のキャラクター情報 -->
    <CurrentCharacterList :character-keys="sortedCharacterKeys" :usage-count="characterUsageCount" />

    <!-- エラー警告 -->
    <InvalidCharacterAlert v-if="hasInvalidCharacters" />

    <!-- キャラ未設定の警告 -->
    <div v-if="hasUnsetCharacters" class="alert alert-warning">
      <TriangleAlert class="w-4 h-4" />
      <div class="flex-1">
        <span class="font-semibold">{{ t('characterChanger.unsetAlert.title', { count: unsetCharacterCount }) }}</span>
        <p class="text-sm mt-1">{{ t('characterChanger.unsetAlert.description') }}</p>
      </div>
    </div>

    <!-- 個別変更セクション（未定義がある場合、または「変更する」を押したときだけ表示） -->
    <CharacterMappingEditor
      v-if="mappingKeys.length > 0"
      :character-keys="mappingKeys"
      :character-mappings="characterMappings"
      :usage-count="mappingUsageCount"
      :has-changes="hasChanges"
      @clear-all="clearAllMappings"
      @update-mapping="updateMapping"
    />

    <div v-if="!isEditing && uniqueCharacterKeys.length > visibleMappingKeys.length" class="text-center">
      <!-- キャラクターを変更する -->
      <button class="btn btn-sm btn-secondary" @click="isEditing = true">
        {{ t(mappingKeys.length > 0 ? 'characterChanger.changeAll' : 'characterChanger.change') }}
      </button>
    </div>

    <!-- 変更内容のプレビュー -->
    <MappingPreview v-if="hasChanges" :character-mappings="characterMappings" :usage-count="mappingUsageCount" />
  </MappingChangerDialog>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { TriangleAlert, Users } from '@lucide/vue'
  import type { ScenarioType } from '@/types/OmikujiData'
  import CurrentCharacterList from './CurrentCharacterList.vue'
  import InvalidCharacterAlert from './InvalidCharacterAlert.vue'
  import CharacterMappingEditor from './CharacterMappingEditor.vue'
  import MappingPreview from './MappingPreview.vue'
  import { useCharacterStats } from './composables/useCharacterStats'
  import { useScenarioStepCharacters } from './composables/useScenarioStepCharacters'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
  import { useMappingChanger } from '@/editor/helpers/shared/useMappingChanger'
  import MappingChangerTrigger from '@/editor/helpers/shared/MappingChangerTrigger.vue'
  import MappingChangerDialog from '@/editor/helpers/shared/MappingChangerDialog.vue'

  const { t } = useI18n()

  // 変更対象のシナリオ(選択中のアイテムに関係するシナリオ。呼び出し側が解決して渡す)
  const props = defineProps<{
    scenarios: ScenarioType[]
    // 問題がないときはラベルを省き、アイコンと件数だけにする
    compact?: boolean
  }>()

  // キャラクターデータ
  const { getCharacterName } = useCharacterLookup()

  const scenarios = computed(() => props.scenarios)

  // キャラクター統計
  const {
    uniqueCharacterKeys,
    characterUsageCount,
    invalidCharacterCount,
    hasInvalidCharacters,
    unsetCharacterCount,
    hasUnsetCharacters,
  } = useCharacterStats(scenarios)

  const status = computed(() => (hasInvalidCharacters.value ? 'invalid' : hasUnsetCharacters.value ? 'unset' : 'ok'))

  // モーダル状態と変更の実行
  const { applyCharacterMapping } = useScenarioStepCharacters()
  const {
    isModalOpen,
    mappings: characterMappings,
    openModal: openModalBase,
    updateMapping,
    closeModal,
    clearAllMappings,
    hasChanges,
    execute,
  } = useMappingChanger(scenarios, applyCharacterMapping)

  // 「変更する」を押したときだけ、正常なキャラクターも変更対象に表示する
  const isEditing = ref(false)

  // 未定義キャラクターを先頭に並べる
  const isUndefinedKey = (key: string) => !getCharacterName(key)
  const sortedCharacterKeys = computed(() => [
    ...uniqueCharacterKeys.value.filter(isUndefinedKey),
    ...uniqueCharacterKeys.value.filter((key) => !isUndefinedKey(key)),
  ])
  const visibleMappingKeys = computed(() =>
    isEditing.value ? sortedCharacterKeys.value : uniqueCharacterKeys.value.filter(isUndefinedKey)
  )

  // キャラ未選択(空キー '')のステップも「変更前」の一つとして扱い、一括でキャラを割り当てられるようにする
  const mappingKeys = computed(() => [...(hasUnsetCharacters.value ? [''] : []), ...visibleMappingKeys.value])
  const mappingUsageCount = computed(() => ({ ...characterUsageCount.value, '': unsetCharacterCount.value }))

  /**
   * モーダルを開く（未定義キャラクターは初期選択状態に）
   */
  const openModal = () => {
    isEditing.value = false
    const initialMappings: Record<string, string> = {}
    uniqueCharacterKeys.value.forEach((charKey) => {
      if (!getCharacterName(charKey)) initialMappings[charKey] = ''
    })
    openModalBase(initialMappings)
  }
</script>
