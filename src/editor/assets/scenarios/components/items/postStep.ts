// src/editor/assets/scenarios/components/items/postStep.ts
import type { ScenarioStepMessageType, ScenarioStepPostType } from '@/types/OmikujiData'
import { getUiMessageSpec } from '@/types/generator'

/** message step が公開する slot 変数の参照(投稿stepの message 初期値に使う) */
export const slotVariableReference = (slotKey: string): string => `[[slot_${slotKey}_<<userId>>]]`

/**
 * UI表示stepに対応する投稿stepの初期message。
 * 投稿対象の slot(UI 仕様の postSlots、省略時は slots 全部)の参照を並べる
 */
export const initialPostMessage = (uiKey: string): string => {
  const spec = getUiMessageSpec(uiKey)
  if (!spec) return ''
  const keys = spec.postSlots ?? spec.slots
  return keys.map(slotVariableReference).join(spec.postSeparator ?? ' ')
}

/** 投稿stepを追加できる UI表示stepか(投稿 ON が既定の UI は、表示と投稿が一体なので対象外) */
export const canAddPostStep = (step: ScenarioStepMessageType): boolean => {
  const spec = getUiMessageSpec(step.uiKey)
  return !!spec && !spec.postByDefault && spec.slots.length > 0
}

/** UI表示stepに対応する投稿stepを作る。キャラクター・アイコン・サウンド・delay は表示stepから引き継ぐ */
export const createPostStepFromMessage = (step: ScenarioStepMessageType): ScenarioStepPostType => ({
  kind: 'post',
  delaySeconds: step.delaySeconds,
  characterKey: step.characterKey,
  iconKey: step.iconKey,
  sound: step.sound,
  soundPath: step.soundPath,
  message: initialPostMessage(step.uiKey),
})
