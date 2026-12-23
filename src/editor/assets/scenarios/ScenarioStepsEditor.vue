<!-- src/editor/assets/scenarios/ScenarioStepsEditor.vue -->
<template>
  <div class="space-y-2">
    <!-- ツールバー -->
    <ScenarioStepToolbar :modelValue="modelValue" @update:modelValue="emit('update:modelValue', $event)" />

    <!-- ステップタブエディター -->
    <ScenarioStepTabs
      :modelValue="modelValue"
      :activeTab="activeTab"
      @select-tab="setActiveTab"
      @add="addNewStep"
      @duplicate="duplicateStep"
      @copy-json="copyStep"
      @paste-json="pasteStep"
      @remove="removeStep"
    />

    <!-- ステップタブの内容 -->
    <template v-if="currentStep">
      <ScenarioStepItem
        :key="currentStep.id"
        :step="currentStep"
        :current-key="currentKey"
        @update:step="updateCurrentStep"
        @add-post-step="addPostStep"
        @convert-to-post-step="convertToPostStep"
      />
    </template>

    <!-- ステップが空の場合 -->
    <template v-else>
      <NoParamsCard :message="t('scenarioStep.stepsEditor.empty')" />
      <button @click="addNewStep" class="btn btn-primary btn-sm">{{ t('scenarioStep.stepsEditor.addFirst') }}</button>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { ScenarioStepRecordType } from '@/types/OmikujiData/'
  import ScenarioStepTabs from './components/tooltab/ScenarioStepTabs.vue'
  import ScenarioStepToolbar from './components/tooltab/ScenarioStepToolbar.vue'
  import ScenarioStepItem from './components/items/ScenarioStepItem.vue'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import { useScenarioStepTabs } from './composables/useScenarioStepTabs'
  import { useScenarioStepClipboard } from './composables/useScenarioStepClipboard'
  import { createPostStepFromMessage } from './components/items/postStep'
  import { generateId } from '@/types/core'

  const { t } = useI18n()
  const navigation = useNavigationStore()
  const { scenarioStepToFocus } = storeToRefs(navigation)

  const props = defineProps<{
    modelValue: ScenarioStepRecordType
    currentKey?: string // 編集中のシナリオのキー(scenarioCall の循環参照チェック用)
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: ScenarioStepRecordType]
  }>()

  // タブロジックをコンポーザブルから取得
  const steps = computed(() => props.modelValue)
  const {
    activeTab,
    currentStep,
    setActiveTab,
    replaceStep,
    updateCurrentStep,
    addNewStep,
    duplicateStep,
    removeStep,
  } = useScenarioStepTabs(steps, (newSteps) => emit('update:modelValue', newSteps))

  // 演出一覧から指定されたステップを選択
  watch(
    () => [scenarioStepToFocus.value, props.currentKey] as const,
    ([target]) => {
      if (!target || target.scenarioKey !== props.currentKey) return
      setActiveTab(target.stepId)
      scenarioStepToFocus.value = null
    },
    { immediate: true }
  )

  // ステップ1件の JSON コピー・貼り付け
  const { copyStep, pasteStep } = useScenarioStepClipboard(steps, replaceStep)

  // UI表示stepの直後に投稿stepを追加する(delay は同じ。表示順は delay 昇順で、同値は挿入順)
  const addPostStep = () => {
    const current = currentStep.value
    if (!current || current.kind !== 'message') return
    const id = generateId()
    const postStep = createPostStepFromMessage({ ...current, message: '' })
    emit('update:modelValue', { ...props.modelValue, [id]: { ...postStep, id } })
    setActiveTab(id)
  }

  // 既存の message を投稿stepへ切り出す(表示stepは message を空にして表示専用にする)
  const convertToPostStep = () => {
    const current = currentStep.value
    if (!current || current.kind !== 'message' || !current.message) return
    const id = generateId()
    const postStep = createPostStepFromMessage(current)
    emit('update:modelValue', {
      ...props.modelValue,
      [current.id]: { ...current, message: '' },
      [id]: { ...postStep, id },
    })
    setActiveTab(id)
  }
</script>
