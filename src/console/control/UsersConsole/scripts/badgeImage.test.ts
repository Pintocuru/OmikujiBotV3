// src/console/control/UsersConsole/scripts/badgeImage.test.ts
import { describe, expect, it } from 'vitest'
import { MAX_BADGE_IMAGE_BYTES, validateBadgeImageFile } from './badgeImage'

describe('validateBadgeImageFile', () => {
  it.each(['image/png', 'image/jpeg', 'image/webp'])('accepts %s files within the size limit', (type) => {
    expect(validateBadgeImageFile({ type, size: MAX_BADGE_IMAGE_BYTES })).toBeNull()
  })

  it('rejects unsupported image types', () => {
    expect(validateBadgeImageFile({ type: 'image/gif', size: 100 })).toBe('unsupported-type')
  })

  it('rejects files larger than 2 MiB', () => {
    expect(validateBadgeImageFile({ type: 'image/png', size: MAX_BADGE_IMAGE_BYTES + 1 })).toBe('too-large')
  })
})
