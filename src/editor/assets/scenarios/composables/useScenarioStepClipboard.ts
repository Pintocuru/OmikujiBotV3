// src/editor/assets/scenarios/composables/useScenarioStepClipboard.ts
import type { Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ScenarioStepSchema, type ScenarioStepRecordType, type ScenarioStepType } from '@/types/OmikujiData'
import { dialog } from '@/common/Dialog/dialogState'
import { useJsonClipboard } from '@/editor/helpers/useJsonClipboard'

/**
 * ステップ1件の JSON コピー・貼り付け(タブのメニューから使う)
 * - コピーする JSON に id は含めない
 * - 貼り付けは、そのステップの内容を置き換える(id と遅延秒数は、貼り付け先のものを保つ)
 * setup 内で呼ぶこと
 */
export const useScenarioStepClipboard = (
  steps: Ref<ScenarioStepRecordType>,
  replaceStep: (id: string, step: ScenarioStepType) => void
) => {
  const { t } = useI18n()

  const clipboard = useJsonClipboard<ScenarioStepType>({
    parse: (raw) => {
      const result = ScenarioStepSchema.safeParse(raw)
      return result.success ? result.data : null
    },
  })

  const copyStep = async (id: string) => {
    const source = steps.value[id]
    if (!source) return
    const { id: _id, ...step } = source
    await clipboard.copyJson(step as ScenarioStepType)
  }

  const pasteStep = async (id: string) => {
    const target = steps.value[id]
    if (!target) return
    const pasted = await clipboard.pasteJson() // 失敗の通知は useJsonClipboard が出す
    if (pasted === null) return

    // 置き換えると元に戻せないので確認する
    const ok = await dialog.confirm({
      title: t('scenarioStep.tabs.pasteConfirmTitle'),
      text: t('scenarioStep.tabs.pasteConfirmText'),
      confirmLabel: t('scenarioStep.tabs.pasteConfirmButton'),
      danger: true,
    })
    if (!ok) return
    replaceStep(id, { ...pasted, delaySeconds: target.delaySeconds })
  }

  return { copyStep, pasteStep }
}
