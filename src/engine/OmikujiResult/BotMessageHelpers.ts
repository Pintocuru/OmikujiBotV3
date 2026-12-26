// src/engine/OmikujiResult/BotMessageHelpers.ts
import { BotMessageSchema, BotMessageSlotsType, BotMessageType } from '@/types/generator'
import { ScenarioStepMessageType } from '@/types/OmikujiData'
import { CharacterResolver } from '../CharacterResolver/CharacterResolver'
import { OmikenCommentType, UserNameSchema } from '@/types/OmikenComment'

/**
 * ScenarioStepMessage から BotMessage を生成
 * - slots は、editor のフォームの値をそのまま使う(変数の値は [[key]] で入れる)
 * - slots が空でも作る(FlightSeat のように到着だけを受け取る UI がある)
 */
export function createBotMessagesFromStep(
  step: ScenarioStepMessageType,
  delaySeconds: number,
  characterResolver?: CharacterResolver,
  omiken?: OmikenCommentType
): BotMessageType[] {
  const user = omiken ? UserNameSchema.parse(omiken) : undefined
  const resolved = characterResolver?.resolveCharacter({ characterKey: step.characterKey, iconKey: step.iconKey })
  const character = resolved && characterResolver?.getCharacter(resolved.characterKey)

  return [
    BotMessageSchema.parse({
      uiKey: step.uiKey,
      delaySeconds,
      user,
      name: character?.displayName || character?.name || '',
      characterKey: resolved?.characterKey,
      iconKey: resolved?.iconKey,
      slots: step.slots as BotMessageSlotsType,
    }),
  ]
}
