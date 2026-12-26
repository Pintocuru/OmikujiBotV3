<!-- src/editor/assets/scenarios/components/items/ScenarioStepItem.vue -->
<template>
  <!-- グリッドレイアウト: 左1/3がプレビュー、右2/3が設定 -->
  <div class="grid grid-cols-3 gap-4">
    <!-- 左側: プレビューエリア -->
    <div class="col-span-1 min-h-xs">
      <ScenarioStepPreview :step="step" />
    </div>

    <!-- 右側: 設定エリア -->
    <div class="col-span-2 space-y-2">
      <!-- ステップタイプ -->
      <SettingItem layout="vertical" icon="Rocket" labelKey="scenarioStep.stepItem.typeLabel">
        <IconRadioGroup
          v-model="stepChoice"
          i18n-prefix="mapText.scenarioStepKind"
          :i18n-base-of="stepChoiceI18nBase"
          :icons="getStepChoiceIcons()"
          :keys="stepChoiceKeys"
          :aria-label="t('scenarioStep.stepItem.typeLabel')"
        />
        <button type="button" class="btn btn-ghost btn-xs mt-1" @click="visibilityOpen = true">
          <ListChecks class="h-4 w-4" />
          {{ t('scenarioStep.stepItem.chooseVisibleTypes') }}
        </button>
      </SettingItem>

      <!-- 表示するステップタイプの選択 -->
      <BaseDialog
        v-model:open="visibilityOpen"
        :title="t('scenarioStep.stepItem.chooseVisibleTypes')"
        icon="ListChecks"
        size="xl"
      >
        <div class="space-y-2">
          <label
            v-for="kind in dialogKinds"
            :key="kind"
            class="flex cursor-pointer items-start gap-3 rounded-md border border-base-300 p-3 hover:border-primary"
          >
            <input
              type="checkbox"
              class="checkbox checkbox-primary checkbox-sm mt-0.5"
              :checked="isStepKindEnabled(kind)"
              @change="setStepKindVisible(kind, ($event.target as HTMLInputElement).checked)"
            />
            <span>
              <span class="block text-sm font-medium">{{ t(`mapText.scenarioStepKind.${kind}.label`) }}</span>
              <span class="block text-xs opacity-60">{{ t(`mapText.scenarioStepKind.${kind}.description`) }}</span>
            </span>
          </label>
          <p class="text-xs opacity-60">{{ t('scenarioStep.stepItem.visibleTypesNote') }}</p>
        </div>
      </BaseDialog>

      <!-- 遅延秒数（全タイプ共通） -->
      <SettingItem
        icon="Clock"
        labelKey="scenarioStep.stepItem.delayLabel"
        descriptionKey="scenarioStep.stepItem.delayDesc"
      >
        <input
          type="number"
          :value="step.delaySeconds"
          min="0"
          step="0.1"
          class="input input-sm w-32"
          placeholder="0"
          @change="commitDelaySeconds($event.target as HTMLInputElement)"
        />
      </SettingItem>

      <!-- 動的コンポーネント表示 -->
      <component
        v-if="currentComponent"
        :is="currentComponent"
        v-bind="componentProps"
        @update:step="handleStepUpdate"
        @add-post-step="emit('add-post-step')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { ListChecks } from '@lucide/vue'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import { optionalStepKinds, useStepKindVisibility } from './useStepKindVisibility'
  import { scenarioStepKinds, type ScenarioStepKind, type ScenarioStepWithIdType } from '@/types/OmikujiData'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'
  import ScenarioStepPreview from '../preview/ScenarioStepPreview.vue'
  import { useScenarioStepItem } from './useScenarioStepItem'
  import { settingsComponentMap } from './ScenarioStepKindMap'
  import { stepChoiceI18nBase, getStepChoiceIcons, type StepChoice } from './stepChoice'
  import { getRegisteredGameScriptKeys } from '@/games/gameScriptRegistry'

  const { t } = useI18n()

  const props = defineProps<{
    step: ScenarioStepWithIdType
    currentKey?: string // 編集中のシナリオのキー(scenarioCall の循環参照チェック用)
  }>()

  const emit = defineEmits<{
    'update:step': [value: ScenarioStepWithIdType]
    'add-post-step': []
  }>()

  // 現在表示する設定コンポーネント
  const currentComponent = computed(() => settingsComponentMap[props.step.kind])

  const { componentProps, commitDelaySeconds, stepChoice, selectableUiKinds, handleStepUpdate } = useScenarioStepItem(
    props,
    emit
  )

  // 選択肢: 表示先の UI(message はここから選ぶ) + message 以外の kind
  // 登録済みのゲームが0 のときは gameScript を除外する(ただし、現在のステップが gameScript なら選択状態を見せるため残す)
  // 上級者向けの kind は、利用者が表示に切り替えるまで隠す(現在のステップの kind は常に見せる)
  const hasGameScripts = getRegisteredGameScriptKeys().length > 0
  const { isStepKindVisible, isStepKindEnabled, setStepKindVisible } = useStepKindVisibility()
  const visibilityOpen = ref(false)
  const dialogKinds = computed(() =>
    optionalStepKinds.filter((kind) => kind !== 'gameScript' || hasGameScripts || props.step.kind === 'gameScript')
  )
  const otherStepKinds = computed(() =>
    scenarioStepKinds.filter(
      (kind): kind is Exclude<ScenarioStepKind, 'message'> =>
        kind !== 'message' &&
        (kind !== 'gameScript' || hasGameScripts || props.step.kind === 'gameScript') &&
        isStepKindVisible(kind, props.step.kind)
    )
  )
  const stepChoiceKeys = computed<StepChoice[]>(() => [...selectableUiKinds.value, ...otherStepKinds.value])
</script>
