// src/common/sounds/soundUtils.ts
import { soundMap } from '@/maps/OmikujiData'
import { SoundKeyType } from '@/types/OmikujiData'
import { getSoundPath as toSoundPath } from '@/common/AppEnv'

/**
 * キーから、サウンドフォルダ基準のパスを返す(実際の URL にするのは、playSound の resolveAsset)
 * 例: 'cute' → 'sounds/FreeSound/cute.mp3'
 */
function getSoundPath(key: string): string | undefined {
  // 'constructor' などの継承プロパティを、登録済みの音として扱わない
  if (!Object.hasOwn(soundMap, key)) return undefined
  const relativePath = soundMap[key as SoundKeyType]
  return relativePath ? toSoundPath(relativePath) : undefined
}

/**
 * sound（プリセットキー）と soundPath（カスタムパス）を解決し、
 * 実際に再生すべきパス(サウンドフォルダ基準)を返す。soundPath が優先される。
 */
export function resolveSound(sound: string, soundPath: string): string | null {
  if (soundPath) return toSoundPath(soundPath)
  if (sound) return getSoundPath(sound) ?? null
  return null
}
