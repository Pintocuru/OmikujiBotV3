// src/ui/bot/KujibikiPanel/composables/resolveKujibikiCharacter.ts
import type { useCharacters } from '@/common/characters/useCharacters'
import type { CharacterReferenceType } from '@/types/OmikujiData/assets/CharacterSchema'
import type { ShownCharacter } from '@/types/ui'

type CharacterResolver = Pick<
  ReturnType<typeof useCharacters>,
  'hasImage' | 'resolveEmotion' | 'iconSrc' | 'getCharacter'
>

/**
 * 設定のキャラクターを、表示用(画像レイヤーとアニメーション)に解決する
 * - 画像がなければ null
 * - 解決は component の外で行う(ジェネレーターは appStore、エディターのプレビューは omikujiStore のキャラクターを使うため)
 */
export const resolveKujibikiCharacter = (
  character: CharacterReferenceType,
  resolver: CharacterResolver
): ShownCharacter | null => {
  if (!resolver.hasImage(character.characterKey)) return null
  const emotion = resolver.resolveEmotion(character.characterKey, character.iconKey)
  return {
    key: character.characterKey,
    layers: resolver.iconSrc(character.characterKey, emotion),
    animation: resolver.getCharacter(character.characterKey)?.image[emotion]?.animation,
  }
}
