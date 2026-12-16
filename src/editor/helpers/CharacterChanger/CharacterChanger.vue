<!-- src/editor/helpers/CharacterChanger/CharacterChanger.vue -->
<template>
  <!-- トリガーボタン -->
  <div
    class="tooltip"
    :data-tip="
      t(
        hasInvalidCharacters
          ? 'characterChanger.tooltip.invalid'
          : hasUnsetCharacters
            ? 'characterChanger.tooltip.unset'
            : 'characterChanger.tooltip.normal'
      )
    "
  >
    <button
      :class="[
        'btn',
        'btn-sm',
        compact && !hasInvalidCharacters && !hasUnsetCharacters ? 'gap-1' : 'gap-2',
        hasInvalidCharacters ? 'btn-warning animate-pulse' : hasUnsetCharacters ? 'btn-warning' : 'btn-ghost',
      ]"
      @click="openModal"
    >
      <Users class="w-4 h-4" />
      <span v-if="!compact || hasInvalidCharacters || hasUnsetCharacters">{{ t('characterChanger.buttonLabel') }}</span>
      <span v-if="hasInvalidCharacters" class="badge badge-sm">
        ⚠️ {{ t('characterChanger.invalidCount', { count: invalidCharacterCount }) }}
      </span>
      <span v-else class="badge badge-sm badge-outline">{{ uniqueCharacterKeys.length }}</span>
      <span v-if="hasUnsetCharacters" class="badge badge-sm">
        {{ t('characterChanger.unsetCount', { count: unsetCharacterCount }) }}
      </span>
    </button>
  </div>

  <!-- モーダル -->
  <BaseDialog
    :open="isModalOpen"
    :title="t('characterChanger.title')"
    icon="Users"
    size="3xl"
    @update:open="onUpdateOpen"
  >
    <div class="space-y-4">
      <!-- 現在のキャラクター情報 -->
      <CurrentCharacterList :character-keys="sortedCharacterKeys" :usage-count="characterUsageCount" />

      <!-- エラー警告 -->
      <InvalidCharacterAlert v-if="hasInvalidCharacters" />

      <!-- キャラ未設定の警告 -->
      <div v-if="hasUnsetCharacters" class="alert alert-warning">
        <TriangleAlert class="w-4 h-4" />
        <div class="flex-1">
          <span class="font-semibold">{{
            t('characterChanger.unsetAlert.title', { count: unsetCharacterCount })
          }}</span>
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
    </div>

    <template #actions>
      <ModalFooterActions
        class="w-full"
        :on-cancel="closeModal"
        :on-save="executeCharacterChange"
        :save-name="t('characterChanger.execute')"
        :disabled="!hasChanges"
      />
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import CurrentCharacterList from './CurrentCharacterList.vue'
  import InvalidCharacterAlert from './InvalidCharacterAlert.vue'
  import CharacterMappingEditor from './CharacterMappingEditor.vue'
  import MappingPreview from './MappingPreview.vue'
  import type { FlowTarget } from './types'
  import { useCharacterStats } from './composables/useCharacterStats'
  import { useMappingModalState } from '@/editor/helpers/shared/useMappingModalState'
  import { useMappingUpdater } from '@/editor/helpers/shared/useMappingUpdater'
  import { useScenarioStepCharacters } from './composables/useScenarioStepCharacters'
  import { useCharacterLookup } from './composables/useCharacterLookup'
  import ModalFooterActions from '@/editor/parts/ModalFooterActions.vue'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import { TriangleAlert, Users } from '@lucide/vue'

  const { t } = useI18n()

  // 変更対象のシナリオ(選択中のアイテムに関係するシナリオ。呼び出し側が解決して渡す)
  const props = defineProps<{
    targets: FlowTarget[]
    // 問題がないときはラベルを省き、アイコンと件数だけにする
    compact?: boolean
  }>()

  // キャラクターデータ
  const { getCharacterName } = useCharacterLookup()

  const allTargets = computed(() => props.targets)

  // キャラクター統計
  const {
    uniqueCharacterKeys,
    characterUsageCount,
    invalidCharacterCount,
    hasInvalidCharacters,
    unsetCharacterCount,
    hasUnsetCharacters,
  } = useCharacterStats(allTargets)

  // モーダル状態
  const {
    isModalOpen,
    mappings: characterMappings,
    openModal: openModalBase,
    updateMapping,
    closeModal,
    clearAllMappings,
    hasChanges,
  } = useMappingModalState()

  // キャラクター更新処理
  const { applyCharacterMappings } = useScenarioStepCharacters()
  const { applyMappingsToAllItems } = useMappingUpdater(allTargets, applyCharacterMappings)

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

  // ×・Esc・バックドロップで閉じたときも、編集中のマッピングを破棄する
  const onUpdateOpen = (open: boolean) => {
    if (!open) closeModal()
  }

  /**
   * キャラクター変更を実行
   */
  const executeCharacterChange = () => {
    if (!hasChanges.value) return
    applyMappingsToAllItems(characterMappings.value)
    closeModal()
  }
</script>

<style scoped src="@/editor/helpers/shared/softPulse.css"></style>
