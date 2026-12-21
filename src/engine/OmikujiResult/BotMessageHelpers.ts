// src/engine/OmikujiResult/BotMessageHelpers.ts
import {
  BotMessageBubbleSchema,
  BotMessageSchema,
  BotMessageSlotsType,
  BotMessageType,
  getUiMessageSpec,
} from '@/types/generator'
import { ScenarioStepMessageType } from '@/types/OmikujiData'
import { CharacterResolver } from '../CharacterResolver/CharacterResolver'
import { OmikenCommentType, UserNameSchema } from '@/types/OmikenComment'

/**
 * ScenarioStepMessage から BotMessage を生成
 * - uiKey ごとの仕様 (bubble を使うか・slots) は UiMessageSpecs で決まる
 * - slots は、editor のフォームの値をそのまま使う(変数の値は [[key]] で入れる)
 */
export function createBotMessagesFromStep(
  step: ScenarioStepMessageType,
  delaySeconds: number,
  characterResolver?: CharacterResolver,
  omiken?: OmikenCommentType
): BotMessageType[] {
  const spec = getUiMessageSpec(step.uiKey)
  const user = omiken ? UserNameSchema.parse(omiken) : undefined
  const slots = Object.keys(step.slots).length > 0 ? (step.slots as BotMessageSlotsType) : undefined

  if (spec?.bubble) {
    // 本文が空でも作る (空メッセージを弾くのは UI 側の責務)
    const message = step.message || ''
    return [createBubbleMessage(step, message, delaySeconds, characterResolver, user, slots)]
  }

  // bubble を使わない UI は slots とキャラクターを渡す。
  // slots が空でも作る(FlightSeat のように到着だけを受け取る UI がある)
  const resolved = characterResolver?.resolveCharacter({ characterKey: step.characterKey, iconKey: step.iconKey })
  return [
    BotMessageSchema.parse({
      uiKey: step.uiKey,
      delaySeconds,
      user,
      characterKey: resolved?.characterKey,
      iconKey: resolved?.iconKey,
      slots: slots ?? {},
    }),
  ]
}

/**
 * Bubbleメッセージを生成
 */
function createBubbleMessage(
  step: ScenarioStepMessageType,
  message: string,
  delaySeconds: number,
  characterResolver?: CharacterResolver,
  user?: BotMessageType['user'],
  slots?: BotMessageSlotsType
): BotMessageType {
  const { characterKey, iconKey } = step
  const resolved = characterResolver?.resolveCharacter({ characterKey, iconKey })
  const character = resolved && characterResolver?.getCharacter(resolved.characterKey)

  return BotMessageBubbleSchema.parse({
    uiKey: step.uiKey,
    delaySeconds,
    user,
    bubble: {
      name: character?.displayName || '',
      message,
      characterKey: resolved?.characterKey,
      iconKey: resolved?.iconKey,
    },
    slots,
  })
}
