// src/console/control/UsersConsole/scripts/badgeImage.test.ts
import { describe, expect, it } from 'vitest'
import {
  BADGE_IMAGE_ACCEPT,
  fitImageSize,
  MAX_BADGE_IMAGE_BYTES,
  MAX_BADGE_IMAGE_EDGE,
  validateBadgeImageFile,
} from './badgeImage'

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

describe('BADGE_IMAGE_ACCEPT', () => {
  it.each(['image/png', 'image/jpeg', 'image/webp'])('includes %s', (type) => {
    expect(BADGE_IMAGE_ACCEPT.split(',')).toContain(type)
  })
})

describe('fitImageSize', () => {
  it.each([
    [48, 24, 24, { width: 24, height: 12 }],
    [24, 48, 24, { width: 12, height: 24 }],
    [10, 10, 24, { width: 10, height: 10 }],
    [24, 24, 24, { width: 24, height: 24 }],
    [1000, 1, 24, { width: 24, height: 1 }],
  ] as const)('fits %i × %i within %i px', (width, height, maxEdge, expected) => {
    expect(fitImageSize(width, height, maxEdge)).toEqual(expected)
  })

  it('uses MAX_BADGE_IMAGE_EDGE by default', () => {
    expect(fitImageSize(100, 100)).toEqual({ width: MAX_BADGE_IMAGE_EDGE, height: MAX_BADGE_IMAGE_EDGE })
  })
})
