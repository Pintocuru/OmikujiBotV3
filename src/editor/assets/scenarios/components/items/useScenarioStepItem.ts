// src/editor/assets/scenarios/components/items/useScenarioStepItem.ts
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { ScenarioStepKind, ScenarioStepType, ScenarioStepWithIdType, UiKind } from '@/types/OmikujiData'
import { getUiMessageSpec } from '@/types/generator'
import { dialog } from '@/common/Dialog/dialogState'
import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
import { useLayoutUiKinds } from '../../composables/useLayoutUiKinds'
import { createDefaultStep } from './createDefaultStep'
import { stepSchemaMap } from './ScenarioStepKindMap'
import { isUiKindChoice, stepToChoice, type StepChoice } from './stepChoice'

type Props = { step: ScenarioStepWithIdType; currentKey?: string }
type Emit = (event: 'update:step', value: ScenarioStepWithIdType) => void

export const useScenarioStepItem = (props: Props, emit: Emit) => {
  const { t } = useI18n()
  const { characterArray } = useCharacterLookup()
  const { layoutUiKinds, defaultUiKind } = useLayoutUiKinds()

  // 動的コンポーネントへ渡す props (currentKey は scenarioCall だけが受け取る)
  const componentProps = computed<Record<string, unknown>>(() =>
    props.step.kind === 'scenarioCall' ? { step: props.step, currentKey: props.currentKey } : { step: props.step }
  )

  // 遅延秒数: 0 以上の数値だけ受け付ける(空欄・不正な値は元の値に戻す)
  const commitDelaySeconds = (input: HTMLInputElement) => {
    const value = Number(input.value)
    const valid = input.value.trim() !== '' && Number.isFinite(value)
    const next = valid ? Math.max(0, value) : props.step.delaySeconds
    input.value = String(next)
    if (next !== props.step.delaySeconds) emit('update:step', { ...props.step, delaySeconds: next })
  }

  // 新規ステップの初期キャラ(先頭のキャラクター)
  const defaultCharacterKey = computed(() => characterArray.value[0]?.key ?? '')

  // kind 別の生データキャッシュ (切り替えても入力内容を失わない)
  const rawStepCache = ref<Partial<Record<ScenarioStepKind, ScenarioStepType>>>({})

  // uiKey: message に切り替える(または message のまま表示先を変える)ときの表示先の UI
  const updateStepType = async (newKind: ScenarioStepKind, uiKey?: UiKind) => {
    const current = props.step
    if (current.kind === newKind) {
      const unchanged = current.kind !== 'message' || uiKey === undefined || current.uiKey === uiKey
      if (unchanged) return
    }

    // 同じ kind のまま(message の表示先だけ変える)なら、現在の内容を引き継ぐ
    const restored =
      current.kind === newKind
        ? current
        : (rawStepCache.value[newKind] ??
          createDefaultStep(newKind, current.delaySeconds, defaultCharacterKey.value, defaultUiKind.value))

    // schema は id を落とすので、id は現在のステップのものを引き継ぐ(別ステップになってしまわないように)
    let next: ScenarioStepWithIdType = {
      ...stepSchemaMap[newKind].parse({
        ...restored,
        ...(uiKey ? { uiKey } : {}),
        kind: newKind,
        delaySeconds: current.delaySeconds,
      }),
      id: current.id,
    }

    // 切り替え先の UI にない slots の項目は引き継げない。値が消えると元に戻せないので、確認する
    const spec = next.kind === 'message' ? getUiMessageSpec(next.uiKey) : undefined
    // 表示先の UI を変えたら、投稿の ON/OFF は切り替え先の既定値にする
    if (next.kind === 'message' && (current.kind !== 'message' || current.uiKey !== next.uiKey)) {
      next = { ...next, post: spec?.postByDefault ?? false }
    }
    if (next.kind === 'message' && spec) {
      const declared = spec.slots ?? []
      const dropped = Object.entries(next.slots ?? {}).filter(([key, value]) => !declared.includes(key) && value !== '')
      if (dropped.length > 0) {
        const ok = await dialog.confirm({
          title: t('scenarioStep.stepItem.dropSlotsTitle'),
          text: t('scenarioStep.stepItem.dropSlotsText'),
          items: dropped.map(([key]) => key),
          confirmLabel: t('scenarioStep.stepItem.dropSlotsConfirm'),
          danger: true,
        })
        if (!ok) return
      }
      next = {
        ...next,
        slots: Object.fromEntries(Object.entries(next.slots ?? {}).filter(([key]) => declared.includes(key))),
      }
    }

    if (current.kind !== newKind) rawStepCache.value[current.kind] = { ...current }
    emit('update:step', next)
  }

  // 表示先の UI: 現在のレイアウトで投稿を受け取れるもの
  // 現在のステップの表示先が含まれない場合(レイアウト変更など)も、選択状態を見せるため末尾に足す
  const selectableUiKinds = computed<UiKind[]>(() => {
    const kinds = layoutUiKinds.value
    const current = props.step.kind === 'message' ? props.step.uiKey : undefined
    return current && !kinds.includes(current) ? [...kinds, current] : kinds
  })

  // IconRadioGroup の v-model 用 (message は表示先の UI として選ぶ)
  const stepChoice = computed<StepChoice>({
    get: () => stepToChoice(props.step),
    set: (choice) => {
      void (isUiKindChoice(choice) ? updateStepType('message', choice) : updateStepType(choice))
    },
  })

  // 子の設定コンポーネントが id を落としても、現在のステップの id を保つ
  const handleStepUpdate = (updated: ScenarioStepType) => emit('update:step', { ...updated, id: props.step.id })

  return { componentProps, commitDelaySeconds, stepChoice, selectableUiKinds, handleStepUpdate }
}
