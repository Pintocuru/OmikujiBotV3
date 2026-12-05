// src/console/control/UsersConsole/scripts/badgeImage.ts
/** 元画像の受け入れ上限。縮小後は 24px 以内の PNG data URL として保存する。 */
export const MAX_BADGE_IMAGE_MB = 2
export const MAX_BADGE_IMAGE_BYTES = MAX_BADGE_IMAGE_MB * 1024 * 1024
export const MAX_BADGE_IMAGE_EDGE = 24

const ACCEPTED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])

/** <input type="file"> の accept に渡す文字列。 */
export const BADGE_IMAGE_ACCEPT = [...ACCEPTED_IMAGE_TYPES].join(',')

export type BadgeImageValidationError = 'unsupported-type' | 'too-large'

/** ファイル選択時の検証。画像のデコード・縮小は resizeBadgeImage で行う。 */
export function validateBadgeImageFile(file: Pick<File, 'type' | 'size'>): BadgeImageValidationError | null {
  if (!ACCEPTED_IMAGE_TYPES.has(file.type)) return 'unsupported-type'
  if (file.size > MAX_BADGE_IMAGE_BYTES) return 'too-large'
  return null
}

/** 画像を長辺 maxEdge 以下に収める。拡大せず、どちらの辺も 1px 以上にする。 */
export function fitImageSize(
  width: number,
  height: number,
  maxEdge = MAX_BADGE_IMAGE_EDGE
): { width: number; height: number } {
  const scale = Math.min(1, maxEdge / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

/** 画像ファイルを読み込み、長辺 MAX_BADGE_IMAGE_EDGE px 以内の PNG data URL にして返す。 */
export function resizeBadgeImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Failed to read image'))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Failed to read image'))
        return
      }

      const image = new Image()
      image.onerror = () => reject(new Error('Failed to decode image'))
      image.onload = () => {
        try {
          const size = fitImageSize(image.width, image.height)
          const canvas = document.createElement('canvas')
          canvas.width = size.width
          canvas.height = size.height
          const context = canvas.getContext('2d')
          if (!context) {
            reject(new Error('Failed to create image canvas'))
            return
          }
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
          resolve(canvas.toDataURL('image/png'))
        } catch {
          reject(new Error('Failed to resize image'))
        }
      }
      image.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}
