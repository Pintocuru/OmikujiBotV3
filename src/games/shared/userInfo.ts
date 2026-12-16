// src/games/shared/userInfo.ts
import { OmikenCommentType, UserNameSchema, UserNameType } from '@/types/OmikenComment'

const UNKNOWN_NAME = 'おみくじBOT'

/**
 * ユーザー情報を準備（omikenの有無を吸収）
 */
export function prepareUserInfo(omiken?: OmikenCommentType, fallbackName: string = UNKNOWN_NAME): UserNameType {
  return UserNameSchema.parse({
    userName: fallbackName,
    userId: UNKNOWN_NAME,
    ...omiken,
  })
}
