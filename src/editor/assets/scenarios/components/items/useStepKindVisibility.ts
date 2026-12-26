// src/editor/assets/scenarios/components/items/useStepKindVisibility.ts
import { ref } from 'vue'
import type { ScenarioStepKind } from '@/types/OmikujiData'

// エディター側の表示設定(データJSONには入れない)
export const STEP_KIND_VISIBILITY_STORAGE_KEY = 'omikujibot:stepKindVisibility'

/**
 * 初回は隠しておくステップタイプ。
 * 「メッセージ」と混同しやすい わんコメ投稿 や、上級者向けの評価ブロックなどで迷わないようにする。
 * 表示先UI(メッセージ等)とサウンドは常時表示で、ここには入れない。
 */
export const optionalStepKinds = ['post', 'variable', 'wordParty', 'gameScript', 'scenarioCall'] as const
export type OptionalStepKind = (typeof optionalStepKinds)[number]

// 利用者が切り替えた種類だけを持つ(true: 表示 / false: 非表示)
type Overrides = Partial<Record<OptionalStepKind, boolean>>

const readOverrides = (): Overrides => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STEP_KIND_VISIBILITY_STORAGE_KEY) ?? '{}') as Record<
      string,
      unknown
    >
    return Object.fromEntries(
      optionalStepKinds.filter((k) => typeof parsed?.[k] === 'boolean').map((k) => [k, parsed[k] as boolean])
    )
  } catch {
    return {}
  }
}

// ステップ編集の各所で共有する
let overrides: ReturnType<typeof ref<Overrides>> | undefined

export const useStepKindVisibility = () => {
  const state = (overrides ??= ref<Overrides>(readOverrides()))

  /** 切り替えていない種類は非表示。現在のステップの種類だけは選択状態を見せるため常に表示する */
  const isStepKindVisible = (kind: ScenarioStepKind, currentKind: ScenarioStepKind): boolean => {
    if (!(optionalStepKinds as readonly string[]).includes(kind)) return true
    if (kind === currentKind) return true
    return state.value?.[kind as OptionalStepKind] ?? false
  }

  const setStepKindVisible = (kind: OptionalStepKind, visible: boolean) => {
    state.value = { ...state.value, [kind]: visible }
    try {
      localStorage.setItem(STEP_KIND_VISIBILITY_STORAGE_KEY, JSON.stringify(state.value))
    } catch {
      // 保存できなくても、この画面の表示は切り替える
    }
  }

  /** 利用者が表示に切り替えたか(現在のステップかは考慮しない。設定ダイアログのチェック状態用) */
  const isStepKindEnabled = (kind: OptionalStepKind): boolean => state.value?.[kind] ?? false

  return { isStepKindVisible, isStepKindEnabled, setStepKindVisible }
}
