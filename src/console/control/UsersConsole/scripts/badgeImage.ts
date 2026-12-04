// src/console/control/UsersConsole/scripts/badgeImage.ts
/** 元画像の受け入れ上限。縮小後は 128px 以内の PNG data URL として保存する。 */
export const MAX_BADGE_IMAGE_BYTES = 2 * 1024 * 1024
export const MAX_BADGE_IMAGE_EDGE = 128

const ACCEPTED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])

export type BadgeImageValidationError = 'unsupported-type' | 'too-large'

/** ファイル選択時の検証。画像のデコード・縮小は UI 側で行う。 */
export function validateBadgeImageFile(file: Pick<File, 'type' | 'size'>): BadgeImageValidationError | null {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) return 'unsupported-type'
  if (file.size > MAX_BADGE_IMAGE_BYTES) return 'too-large'
  return null
}
