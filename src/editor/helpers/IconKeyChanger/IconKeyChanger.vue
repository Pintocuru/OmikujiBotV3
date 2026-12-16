<!-- src/editor/helpers/IconKeyChanger/IconKeyChanger.vue -->
<template>
  <!-- トリガーボタン -->
  <MappingChangerTrigger
    :icon="ImageIcon"
    :label="t('iconKeyChanger.buttonLabel')"
    :tooltip="t(hasInvalidIconKeys ? 'iconKeyChanger.tooltip.invalid' : 'iconKeyChanger.tooltip.normal')"
    :status="hasInvalidIconKeys ? 'invalid' : 'ok'"
    :compact="compact"
    @click="openModal"
  >
    <span v-if="hasInvalidIconKeys" class="badge badge-sm gap-1">
      <TriangleAlert class="w-3 h-3" />
      {{ invalidIconKeyCount }}
    </span>
    <span v-else class="badge badge-sm badge-outline">{{ usedIconCount }}</span>
  </MappingChangerTrigger>

  <!-- モーダル -->
  <MappingChangerDialog
    :open="isModalOpen"
    :title="t('iconKeyChanger.buttonLabel')"
    icon="Image"
    :can-execute="hasChanges"
    @close="closeModal"
    @execute="execute"
  >
    <CurrentIconList :groups="usedIconGroups" />

    <InvalidIconKeyAlert v-if="hasInvalidIconKeys" />

    <!-- 変更エディター（不正キーがある場合、または「変更する」を押したときだけ表示） -->
    <IconKeyMappingEditor
      v-if="visiblePairs.length > 0"
      :pairs="visiblePairs"
      :icon-key-mappings="iconKeyMappings"
      :has-changes="hasChanges"
      @clear-all="clearAllMappings"
      @update-mapping="updateMapping"
    />

    <div v-if="!isEditing && changeableIconPairs.length > visiblePairs.length" class="text-center">
      <button class="btn btn-sm btn-secondary" @click="isEditing = true">
        {{ t('iconKeyChanger.changeAll') }}
      </button>
    </div>

    <IconKeyMappingPreview v-if="hasChanges" :icon-key-mappings="iconKeyMappings" :usage-count="iconKeyUsageCount" />
  </MappingChangerDialog>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { ImageIcon, TriangleAlert } from '@lucide/vue'
  import type { ScenarioType } from '@/types/OmikujiData'
  import CurrentIconList from './CurrentIconList.vue'
  import InvalidIconKeyAlert from './InvalidIconKeyAlert.vue'
  import IconKeyMappingEditor from './IconKeyMappingEditor.vue'
  import IconKeyMappingPreview from './IconKeyMappingPreview.vue'
  import { useIconKeyStats } from './composables/useIconKeyStats'
  import { useUsedIconGroups } from './composables/useUsedIconGroups'
  import { useScenarioStepIconKeys } from './composables/useScenarioStepIconKeys'
  import { toCompositeKey } from './compositeKey'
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

  const scenarios = computed(() => props.scenarios)

  const { invalidIconKeyPairs, iconKeyUsageCount, hasInvalidIconKeys, invalidIconKeyCount } = useIconKeyStats(scenarios)

  const { usedIconGroups, usedIconCount, changeableIconPairs } = useUsedIconGroups(
    iconKeyUsageCount,
    invalidIconKeyPairs
  )

  // モーダル状態と変更の実行
  const { applyIconKeyMapping } = useScenarioStepIconKeys()
  const {
    isModalOpen,
    mappings: iconKeyMappings,
    openModal: openModalBase,
    updateMapping,
    closeModal,
    clearAllMappings,
    hasChanges,
    execute,
  } = useMappingChanger(scenarios, applyIconKeyMapping)

  // 「変更する」を押したときだけ、有効なアイコンも変更対象に表示する
  const isEditing = ref(false)
  const visiblePairs = computed(() =>
    isEditing.value ? changeableIconPairs.value : changeableIconPairs.value.filter((pair) => pair.invalid)
  )

  /**
   * モーダルを開く（不正キーを初期選択状態に）
   */
  const openModal = () => {
    isEditing.value = false
    const initialMappings: Record<string, string> = {}
    invalidIconKeyPairs.value.forEach(({ characterKey, iconKey }) => {
      initialMappings[toCompositeKey(characterKey, iconKey)] = ''
    })
    openModalBase(initialMappings)
  }
</script>
